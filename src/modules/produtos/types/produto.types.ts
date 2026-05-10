export interface Produto {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  fotoKey?: string;
  fotoUrl?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface UploadFotoInput {
  produtoId: string;
  nomeArquivo: string;
  mimeType: string;
  tamanhoBytes: number;
}

export interface UploadFotoOutput {
  urlUpload: string;
  fotoKey: string;
  expiraEm: number;
}

export interface ProdutoFotoProcessadaEvent {
  produtoId: string;
  fotoKey: string;
  bucketName: string;
  tamanhoBytes: number;
  processadoEm: string;
}
