import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { SnsService } from '../services/sns.service';
import { CriarPedidoInput, Pedido, PedidoCriadoEvent, PedidoStatus } from '../types/pedido.types';
import { logger } from '../../../shared/utils/logger';
import { created, badRequest, serverError } from '../../../shared/utils/response';
import { randomUUID } from 'crypto';

// Lambda acionado por: POST /pedidos
// Responsabilidade: validar o pedido, calcular o total
// e publicar evento no SNS pra processar de forma assíncrona
export const criar = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {

  logger.info('Requisição de criação de pedido recebida');

  if (!event.body) {
    return badRequest('Body da requisição é obrigatório');
  }

  let body: CriarPedidoInput;

  try {
    body = JSON.parse(event.body);
  } catch {
    return badRequest('Body inválido — envie um JSON válido');
  }

  const { clienteId, clienteEmail, itens } = body;

  // Validações de negócio
  if (!clienteId || !clienteEmail || !itens?.length) {
    return badRequest('clienteId, clienteEmail e itens são obrigatórios');
  }

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clienteEmail);
  if (!emailValido) {
    return badRequest('clienteEmail inválido');
  }

  // Calcula o subtotal de cada item e o total do pedido
  // isso é feito no servidor — nunca confie em valores vindos do frontend
  const itensComSubtotal = itens.map(item => ({
    ...item,
    subtotal: item.quantidade * item.precoUnitario,
  }));

  const total = itensComSubtotal.reduce((acc, item) => acc + item.subtotal, 0);

  // Monta o pedido completo
  const pedido: Pedido = {
    id: randomUUID(),
    clienteId,
    clienteEmail,
    itens: itensComSubtotal,
    total,
    status: PedidoStatus.CRIADO,
    criadoEm: new Date().toISOString(),
  };

  logger.info('Pedido criado', {
    pedidoId: pedido.id,
    clienteId,
    total,
    quantidadeItens: itens.length,
  });

  // Publica no SNS — email, estoque e nota fiscal
  // processam de forma assíncrona e independente
  const evento: PedidoCriadoEvent = {
    pedidoId: pedido.id,
    clienteId: pedido.clienteId,
    clienteEmail: pedido.clienteEmail,
    itens: pedido.itens,
    total: pedido.total,
    criadoEm: pedido.criadoEm,
  };

  try {
    const snsService = new SnsService();
    await snsService.publicarPedidoCriado(evento);

    logger.info('Evento pedido-criado publicado no SNS', {
      pedidoId: pedido.id,
    });
  } catch (error) {
    logger.error('Erro ao publicar evento no SNS', {
      pedidoId: pedido.id,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });

    return serverError();
  }

  // Retorna 201 imediatamente — sem esperar email, estoque ou nota
  // o cliente sabe que o pedido foi recebido
  // o processamento acontece em background
  return created(pedido);
};
