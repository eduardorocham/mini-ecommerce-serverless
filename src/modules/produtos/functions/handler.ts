import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { S3Service } from '../services/s3.service';
import { UploadFotoInput } from '../types/produto.types';
import { logger } from '../../../shared/utils/logger';
import { success, badRequest, serverError } from '../../../shared/utils/response';

export const uploadFoto = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const produtoId = event.pathParameters?.id;

  logger.info('Requisição de upload recebida', { produtoId });

  if (!produtoId) {
    return badRequest('produtoId é obrigatório');
  }

  if (!event.body) {
    return badRequest('Body da requisição é obrigatório');
  }

  let body: Omit<UploadFotoInput, 'produtoId'>;

  try {
    body = JSON.parse(event.body);
  } catch {
    return badRequest('Body inválido — envie um JSON válido');
  }

  const { nomeArquivo, mimeType, tamanhoBytes } = body;

  if (!nomeArquivo || !mimeType || !tamanhoBytes) {
    return badRequest('nomeArquivo, mimeType e tamanhoBytes são obrigatórios');
  }

  const mimeTypesPermitidos = ['image/jpeg', 'image/png', 'image/webp'];

  if (!mimeTypesPermitidos.includes(mimeType)) {
    return badRequest(`mimeType inválido. Permitidos: ${mimeTypesPermitidos.join(', ')}`);
  }

  // Limite de 5MB
  const limiteBytes = 5 * 1024 * 1024;
  if (tamanhoBytes > limiteBytes) {
    return badRequest('Arquivo muito grande. Limite: 5MB');
  }

  try {
    const input: UploadFotoInput = {
      produtoId,
      nomeArquivo,
      mimeType,
      tamanhoBytes,
    };

    const s3 = new S3Service();
    const output = await s3.gerarUrlUpload(input);

    logger.info('Presigned URL gerada com sucesso', {
      produtoId,
      fotoKey: output.fotoKey,
    });

    return success(output);
  } catch (error) {
    logger.error('Erro ao gerar presigned URL', {
      produtoId,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });

    return serverError();
  }
};
