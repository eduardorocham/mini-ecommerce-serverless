import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { PedidoCriadoEvent } from '../types/pedido.types';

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

  async publicarPedidoCriado(evento: PedidoCriadoEvent): Promise<void> {
    const topicoArn = process.env.TOPICO_PEDIDO_CRIADO_ARN;

    if (!topicoArn) {
      throw new Error('TOPICO_PEDIDO_CRIADO_ARN não definido');
    }

    await this.publicar(topicoArn, evento);
  }
}
