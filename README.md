# postoradar-notifications

Serviço de Notificações do **PostoRadar**. Consome os eventos de atualização
de preço publicados no Kafka pela `postoradar-api` e os retransmite em tempo
real via WebSocket (Socket.IO) para todos os clientes conectados (UC08).

## Stack

- Node.js + TypeScript
- Express (apenas para o healthcheck)
- Socket.IO (WebSocket)
- KafkaJS (consumidor)

## Arquitetura

```
src/
├── config/        # carregamento e validação das variáveis de ambiente
├── messaging/      # contrato do evento preco-atualizado e o consumidor Kafka
├── ws/             # servidor Socket.IO
├── app.ts          # composição do Express (só o /health)
└── index.ts        # bootstrap: http.Server + socket.io + consumidor Kafka
```

Fluxo: **Kafka (`preco-atualizado`) → valida o payload → `io.emit('preco:atualizado', dados)`**.
Este serviço é stateless: não persiste nada, só retransmite.

## Como rodar

Pré-requisitos: Node.js 20+ e um broker Kafka acessível.

```bash
npm install
cp .env.example .env   # ajuste KAFKA_BROKERS se necessário
npm run dev
```

O serviço sobe por padrão em `http://localhost:3335`.

Há um `Dockerfile` para rodar em container. Para subir junto com o restante
do ambiente (Kafka, API, etc.), use o `docker-compose` do repositório
`postoradar-infra` (`docker compose up -d --build`).

### Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | Servidor com hot reload (tsx) |
| `npm run build` | Compila TypeScript para `dist/` |
| `npm start` | Executa a build de produção |
| `npm test` | Roda os testes (Vitest) |

## Endpoints e eventos

| Tipo | Nome | Descrição |
| --- | --- | --- |
| HTTP GET | `/health` | Healthcheck do serviço |
| WebSocket (servidor → cliente) | `preco:atualizado` | Emitido quando qualquer preço é atualizado |

Payload de `preco:atualizado`:

```json
{
  "postoId": "...",
  "nomePosto": "...",
  "bairro": "...",
  "cidade": "...",
  "latitude": -8.05,
  "longitude": -34.9,
  "combustivel": "GASOLINA_COMUM",
  "valor": 5.79,
  "reportadoPor": "...",
  "atualizadoEm": "2026-07-02T12:00:00.000Z"
}
```

## Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `PORT` | `3335` | Porta HTTP/WebSocket |
| `NODE_ENV` | `development` | Ambiente de execução |
| `KAFKA_BROKERS` | `localhost:9092` | Brokers Kafka separados por vírgula |
