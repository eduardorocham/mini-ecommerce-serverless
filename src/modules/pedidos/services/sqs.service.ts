import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

export class SqsService {
  private readonly client: SQSClient;

  constructor() {
    this.client = new SQSClient({
      region: 'us-east-1',
      endpoint: process.env.AWS_ENDPOINT ?? 'http://localhost:4566',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? 'test',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'test',
      },
    });
  }

  private async enviar(urlFila: string, payload: unknown): Promise<void> {
    const command = new SendMessageCommand({
      QueueUrl: urlFila,
      MessageBody: JSON.stringify(payload),
    });

    await this.client.send(command);
  }

  async enviarParaFilaEmail(payload: unknown): Promise<void> {
    const urlFila = process.env.FILA_EMAIL_URL;

    if (!urlFila) {
      throw new Error('FILA_EMAIL_URL não definido');
    }

    await this.enviar(urlFila, payload);
  }

  async enviarParaFilaEstoque(payload: unknown): Promise<void> {
    const urlFila = process.env.FILA_ESTOQUE_URL;

    if (!urlFila) {
      throw new Error('FILA_ESTOQUE_URL não definido');
    }

    await this.enviar(urlFila, payload);
  }

  async enviarParaFilaNota(payload: unknown): Promise<void> {
    const urlFila = process.env.FILA_NOTA_URL;

    if (!urlFila) {
      throw new Error('FILA_NOTA_URL não definido');
    }

    await this.enviar(urlFila, payload);
  }
}
