import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { UploadFotoInput, UploadFotoOutput } from '../types/produto.types';

export class S3Service {
  private readonly client: S3Client;
  private readonly bucketName: string;

  constructor() {
    this.client = new S3Client({
      region: 'us-east-1',
      endpoint: process.env.AWS_ENDPOINT ?? 'http://localhost:4566',
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? 'test',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'test',
      },
    });

    this.bucketName = process.env.BUCKET_PRODUTOS!;
  }

  async gerarUrlUpload(input: UploadFotoInput): Promise<UploadFotoOutput> {
    const fotoKey = `produtos/${input.produtoId}/${Date.now()}-${input.nomeArquivo}`;
    const expiracaoSegundos = 300; // 5 minutos

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: fotoKey,
      ContentType: input.mimeType,
      ContentLength: input.tamanhoBytes,
    });

    const urlUpload = await getSignedUrl(this.client, command, {
      expiresIn: expiracaoSegundos,
    });

    return {
      urlUpload,
      fotoKey,
      expiraEm: Date.now() + expiracaoSegundos * 1000,
    };
  }

  async gerarUrlDownload(fotoKey: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: fotoKey,
    });

    return getSignedUrl(this.client, command, { expiresIn: 3600 }); // 1 hora
  }

  async deletarFoto(fotoKey: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: fotoKey,
    });

    await this.client.send(command);
  }
}
