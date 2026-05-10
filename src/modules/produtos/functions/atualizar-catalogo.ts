import { SQSEvent } from 'aws-lambda';
import { ProdutoFotoProcessadaEvent } from '../types/produto.types';
import { logger } from '../../../shared/utils/logger';

// Lambda acionado por: mensagem na fila-catalogo
// Responsabilidade: atualizar o catálogo de produtos com a nova foto
// em produção atualizaria o banco de dados com o fotoKey
export const handler = async (event: SQSEvent): Promise<void> => {
  logger.info('Mensagens recebidas na fila-catalogo', {
    quantidade: event.Records.length,
  });

  for (const record of event.Records) {
    // O SNS encapsula a mensagem num envelope — precisamos fazer dois parses
    const envelope = JSON.parse(record.body);
    const evento: ProdutoFotoProcessadaEvent = JSON.parse(envelope.Message);

    logger.info('Atualizando catálogo', {
      produtoId: evento.produtoId,
      fotoKey: evento.fotoKey,
    });

    // Em produção seria algo como:
    // await db.produtos.update({
    //   where: { id: evento.produtoId },
    //   data: { fotoKey: evento.fotoKey, atualizadoEm: new Date() }
    // });

    logger.info('Catálogo atualizado com sucesso', {
      produtoId: evento.produtoId,
    });
  }
};
