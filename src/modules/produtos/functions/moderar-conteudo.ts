import { SQSEvent } from 'aws-lambda';
import { ProdutoFotoProcessadaEvent } from '../types/produto.types';
import { logger } from '../../../shared/utils/logger';

// Lambda acionado por: mensagem na fila-moderacao
// Responsabilidade: verificar se a foto segue as políticas do e-commerce
// em produção chamaria um serviço de IA como AWS Rekognition
export const handler = async (event: SQSEvent): Promise<void> => {
  logger.info('Mensagens recebidas na fila-moderacao', {
    quantidade: event.Records.length,
  });

  for (const record of event.Records) {
    const envelope = JSON.parse(record.body);
    const evento: ProdutoFotoProcessadaEvent = JSON.parse(envelope.Message);

    logger.info('Moderando foto', {
      produtoId: evento.produtoId,
      fotoKey: evento.fotoKey,
    });

    // Em produção seria algo como:
    // const resultado = await rekognition.detectModerationLabels({
    //   Image: { S3Object: { Bucket: evento.bucketName, Name: evento.fotoKey } }
    // });
    // if (resultado.ModerationLabels.length > 0) {
    //   await deletarFoto(evento.fotoKey);
    //   await notificarVendedor(evento.produtoId);
    // }

    logger.info('Foto aprovada na moderação', {
      produtoId: evento.produtoId,
    });
  }
};
