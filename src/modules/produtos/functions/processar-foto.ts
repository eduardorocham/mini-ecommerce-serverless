import { S3Event } from 'aws-lambda';
import { SnsService } from '../services/sns.service';
import { ProdutoFotoProcessadaEvent } from '../types/produto.types';
import { logger } from '../../../shared/utils/logger';

export const handler = async (event: S3Event): Promise<void> => {
  logger.info('Evento S3 recebido', { registros: event.Records.length });

  for (const record of event.Records) {
    const bucketName = record.s3.bucket.name;

    // O S3 codifica caracteres especiais na chave — precisamos decodificar
    // ex: "foto%20produto.jpg" vira "foto produto.jpg"
    const fotoKey = decodeURIComponent(
      record.s3.object.key.replace(/\+/g, ' ')
    );

    const tamanhoBytes = record.s3.object.size;

    logger.info('Processando foto', { bucketName, fotoKey, tamanhoBytes });

    // Extrai o produtoId do caminho
    // formato esperado: produtos/{produtoId}/{timestamp}-{nomeArquivo}
    // ex: produtos/123/1704067200000-foto-iphone.jpg
    const partes = fotoKey.split('/');

    if (partes.length < 3) {
      logger.warn('Formato de chave inválido — ignorando', { fotoKey });
      continue;
    }

    const produtoId = partes[1];

    const evento: ProdutoFotoProcessadaEvent = {
      produtoId,
      fotoKey,
      bucketName,
      tamanhoBytes,
      processadoEm: new Date().toISOString(),
    };

    try {
      const snsService = new SnsService();
      await snsService.publicarFotoProcessada(evento);

      logger.info('Evento publicado no SNS com sucesso', {
        produtoId,
        fotoKey,
      });
    } catch (error) {
      logger.error('Erro ao publicar evento no SNS', {
        produtoId,
        fotoKey,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      });

      // Lançamos o erro pra o Lambda falhar
      // assim o S3 pode tentar novamente
      throw error;
    }
  }
};
