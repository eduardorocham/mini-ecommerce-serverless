import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { ProdutoFotoProcessadaEvent } from '../types/produto.types';

export class SnsService {
  private readonly client: SNSClient;

  constructor() {
    this.client = new SNSClient({
      region: 'us-east-1',
      endpoint: process.env.AWS_ENDPOINT,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });
  }

  private async publicar(topicoArn: string, payload: unknown): Promise<void> {
    const command = new PublishCommand({
      TopicArn: topicoArn,
      Message: JSON.stringify(payload),
    });

    await this.client.send(command);
  }

  async publicarFotoProcessada(evento: ProdutoFotoProcessadaEvent): Promise<void> {
    const topicoArn = process.env.TOPICO_PRODUTO_EVENTS_ARN;

    if (!topicoArn) {
      throw new Error('TOPICO_PRODUTO_EVENTS_ARN não definido');
    }

    await this.publicar(topicoArn, evento);
  }
}
