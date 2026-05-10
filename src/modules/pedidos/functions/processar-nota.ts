import { SQSEvent } from 'aws-lambda';
import { PedidoCriadoEvent } from '../types/pedido.types';
import { logger } from '../../../shared/utils/logger';

// Lambda acionado por: mensagem na fila-nota
// Responsabilidade: gerar a nota fiscal do pedido
// em produção geraria o PDF e salvaria no S3
export const handler = async (event: SQSEvent): Promise<void> => {
  logger.info('Mensagens recebidas na fila-nota', {
    quantidade: event.Records.length,
  });

  for (const record of event.Records) {
    const envelope = JSON.parse(record.body);
    const evento: PedidoCriadoEvent = JSON.parse(envelope.Message);

    logger.info('Gerando nota fiscal', {
      pedidoId: evento.pedidoId,
      total: evento.total,
    });

    // Em produção seria algo como:
    // const pdf = await gerarPDF(evento);
    // await s3Client.send(new PutObjectCommand({
    //   Bucket: process.env.BUCKET_NOTAS,
    //   Key: `notas-fiscais/${evento.pedidoId}.pdf`,
    //   Body: pdf,
    //   ContentType: 'application/pdf',
    // }));

    logger.info('Nota fiscal gerada com sucesso', {
      pedidoId: evento.pedidoId,
      clienteEmail: evento.clienteEmail,
    });
  }
};
