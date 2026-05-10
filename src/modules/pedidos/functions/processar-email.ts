import { SQSEvent } from 'aws-lambda';
import { PedidoCriadoEvent } from '../types/pedido.types';
import { logger } from '../../../shared/utils/logger';

// Lambda acionado por: mensagem na fila-email
// Responsabilidade: enviar email de confirmação pro cliente
// em produção usaria AWS SES, SendGrid ou Nodemailer
export const handler = async (event: SQSEvent): Promise<void> => {
  logger.info('Mensagens recebidas na fila-email', {
    quantidade: event.Records.length,
  });

  for (const record of event.Records) {
    // Duplo parse — SNS encapsula a mensagem num envelope
    const envelope = JSON.parse(record.body);
    const evento: PedidoCriadoEvent = JSON.parse(envelope.Message);

    logger.info('Enviando email de confirmação', {
      pedidoId: evento.pedidoId,
      clienteEmail: evento.clienteEmail,
    });

    // Em produção seria algo como:
    // await sesClient.send(new SendEmailCommand({
    //   To: evento.clienteEmail,
    //   Subject: `Pedido #${evento.pedidoId} confirmado!`,
    //   Body: `Seu pedido de R$ ${evento.total} foi recebido.`
    // }));

    logger.info('Email enviado com sucesso', {
      pedidoId: evento.pedidoId,
      clienteEmail: evento.clienteEmail,
      total: evento.total,
    });
  }
};
