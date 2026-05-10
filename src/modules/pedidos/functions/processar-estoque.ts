import { SQSEvent } from 'aws-lambda';
import { PedidoCriadoEvent } from '../types/pedido.types';
import { logger } from '../../../shared/utils/logger';

// Lambda acionado por: mensagem na fila-estoque
// Responsabilidade: reservar os itens do pedido no estoque
// em produção atualizaria o banco de dados de estoque
export const handler = async (event: SQSEvent): Promise<void> => {
  logger.info('Mensagens recebidas na fila-estoque', {
    quantidade: event.Records.length,
  });

  for (const record of event.Records) {
    const envelope = JSON.parse(record.body);
    const evento: PedidoCriadoEvent = JSON.parse(envelope.Message);

    logger.info('Reservando itens no estoque', {
      pedidoId: evento.pedidoId,
      quantidadeItens: evento.itens.length,
    });

    for (const item of evento.itens) {
      // Em produção seria algo como:
      // await db.estoque.decrement({
      //   where: { produtoId: item.produtoId },
      //   quantidade: item.quantidade
      // });

      logger.info('Item reservado', {
        pedidoId: evento.pedidoId,
        produtoId: item.produtoId,
        nomeProduto: item.nomeProduto,
        quantidade: item.quantidade,
      });
    }

    logger.info('Estoque atualizado com sucesso', {
      pedidoId: evento.pedidoId,
    });
  }
};
