# mini-ecommerce

Mini e-commerce **serverless** orientado a eventos, rodando 100% localmente com
[LocalStack](https://www.localstack.cloud/) (S3, SQS, SNS, Lambda) e o
[Serverless Framework](https://www.serverless.com/).

A ideia é demonstrar uma arquitetura assíncrona: as APIs HTTP respondem na hora
e o trabalho pesado (enviar email, baixar estoque, gerar nota, atualizar
catálogo, moderar conteúdo) acontece em background via **SNS → SQS → Lambda**.

## Arquitetura

```
POST /pedidos ──► SNS (pedido-criado) ──┬─► SQS fila-email   ──► processarEmail
                                        ├─► SQS fila-estoque ──► processarEstoque
                                        └─► SQS fila-nota    ──► processarNota

POST /produtos/{id}/foto ──► S3 (presigned URL)
   upload no S3 ──► processarFoto ──► SNS (produto-events) ──┬─► SQS fila-catalogo  ──► atualizarCatalogo
                                                             └─► SQS fila-moderacao ──► moderarConteudo
```

Cada fila SQS tem uma **DLQ** (dead-letter queue) com `maxReceiveCount: 3`.

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18+
- [Docker](https://www.docker.com/) e Docker Compose (para o LocalStack)
- Serverless Framework — vem como dependência de dev, então `npx serverless`
  funciona sem instalação global.

## Setup

```bash
# 1. Instalar dependências
npm install

# 2. Criar o arquivo de ambiente a partir do exemplo
cp .env.example .env

# 3. Subir o LocalStack (S3, SQS, SNS, Lambda) em background
docker compose up -d

# 4. Provisionar a infra e o código no LocalStack
npx serverless deploy --stage local
```

> O `stage` padrão já é `local`, então `npx serverless deploy` também funciona.

## Rodando localmente

Para iterar no código sem fazer deploy a cada mudança, use o **serverless-offline**,
que sobe as rotas HTTP na porta `3000`:

```bash
npx serverless offline --stage local
```

A API fica disponível em `http://localhost:3000`.

## Endpoints HTTP

### Criar pedido — `POST /pedidos`

```bash
curl -X POST http://localhost:3000/pedidos \
  -H "Content-Type: application/json" \
  -d '{
    "clienteId": "c-123",
    "clienteEmail": "cliente@exemplo.com",
    "itens": [
      { "produtoId": "p-1", "quantidade": 2, "precoUnitario": 49.90 }
    ]
  }'
```

Retorna **201** com o pedido criado e publica o evento `pedido-criado` no SNS.
O total é calculado no servidor (nunca confia no valor do cliente).

### Gerar URL de upload de foto — `POST /produtos/{id}/foto`

```bash
curl -X POST http://localhost:3000/produtos/p-1/foto \
  -H "Content-Type: application/json" \
  -d '{
    "nomeArquivo": "foto.jpg",
    "mimeType": "image/jpeg",
    "tamanhoBytes": 102400
  }'
```

Retorna uma **presigned URL** do S3 para upload direto. Aceita `image/jpeg`,
`image/png` e `image/webp`, com limite de 5MB. Ao concluir o upload, a Lambda
`processarFoto` é disparada pelo evento do S3.

## Estrutura do projeto

```
src/
├── modules/
│   ├── pedidos/
│   │   ├── functions/   # handlers HTTP e consumidores SQS
│   │   ├── services/    # integração com SNS/SQS
│   │   └── types/
│   └── produtos/
│       ├── functions/
│       ├── services/    # integração com S3/SNS/SQS
│       └── types/
└── shared/
    └── utils/           # logger e helpers de resposta HTTP
```

## Comandos úteis

```bash
docker compose logs -f localstack   # acompanhar logs do LocalStack
npx serverless deploy --stage local # redeploy após mudanças de infra
npx serverless offline              # rodar as rotas HTTP localmente
docker compose down                 # derrubar o LocalStack
```

## Notas

- As credenciais AWS no `.env` são fictícias (`test`/`test`) — o LocalStack
  aceita qualquer valor.
- Os dados do LocalStack são persistidos em `./localstack-data/` entre restarts.
- `.env`, `node_modules/`, `.serverless/` e `localstack-data/` são ignorados pelo git.
