import { createServer } from 'node:http';
import type { Consumer } from 'kafkajs';
import { createApp } from './app';
import { env } from './config/env';
import { iniciarKafkaConsumer } from './messaging/kafka-consumer';
import { criarSocketServer } from './ws/socket-server';

const app = createApp();
const httpServer = createServer(app);
const io = criarSocketServer(httpServer);

httpServer.listen(env.PORT, () => {
  console.log(`postoradar-notifications ouvindo em http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

// O servidor HTTP/WebSocket sobe imediatamente; o consumidor Kafka tenta se
// conectar em segundo plano com retentativas, sem derrubar o processo caso o
// broker ainda não esteja no ar (RNF06 — tolerância a falhas).
let consumer: Consumer | undefined;
async function conectarComRetentativas(): Promise<void> {
  for (;;) {
    try {
      consumer = await iniciarKafkaConsumer(io);
      return;
    } catch (err) {
      console.error('Falha ao conectar no Kafka, tentando novamente em 5s...', err);
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}
void conectarComRetentativas();

async function shutdown(signal: string): Promise<void> {
  console.log(`\nRecebido ${signal}, encerrando...`);
  await consumer?.disconnect();
  httpServer.close(() => process.exit(0));
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
