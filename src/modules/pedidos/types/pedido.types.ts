export interface ItemPedido {
  produtoId: string;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface Pedido {
  id: string;
  clienteId: string;
  clienteEmail: string;
  itens: ItemPedido[];
  total: number;
  status: PedidoStatus;
  criadoEm: string;
}

export enum PedidoStatus {
  CRIADO = 'CRIADO',
  CONFIRMADO = 'CONFIRMADO',
  SEPARANDO = 'SEPARANDO',
  ENVIADO = 'ENVIADO',
  ENTREGUE = 'ENTREGUE',
  CANCELADO = 'CANCELADO',
}

export interface CriarPedidoInput {
  clienteId: string;
  clienteEmail: string;
  itens: Omit<ItemPedido, 'subtotal'>[];
}

export interface PedidoCriadoEvent {
  pedidoId: string;
  clienteId: string;
  clienteEmail: string;
  itens: ItemPedido[];
  total: number;
  criadoEm: string;
}
