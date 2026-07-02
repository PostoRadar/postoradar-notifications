import { Kafka, logLevel, type Consumer } from 'kafkajs';
import type { Server } from 'socket.io';
import { env } from '../config/env';
import { precoAtualizadoEventSchema, TOPICO_PRECO_ATUALIZADO } from './events';

function criarConsumer(): Consumer {
  const kafka = new Kafka({
    clientId: 'postoradar-notifications',
    brokers: env.KAFKA_BROKERS.split(',').map((b) => b.trim()),
    logLevel: logLevel.ERROR,
  });

  return kafka.consumer({ groupId: 'postoradar-notifications' });
}

/**
 * Conecta, assina o tópico preco-atualizado e retransmite cada evento válido
 * via Socket.IO. Usa os retries padrão do kafkajs para reconectar sozinho
 * caso o broker caia depois de já estar rodando (RNF06 — tolerância a falhas).
 */
export async function iniciarKafkaConsumer(io: Server): Promise<Consumer> {
  const consumer = criarConsumer();

  await consumer.connect();
  await consumer.subscribe({ topic: TOPICO_PRECO_ATUALIZADO, fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const raw = message.value?.toString();
      if (!raw) return;

      let payload: unknown;
      try {
        payload = JSON.parse(raw);
      } catch (err) {
        console.error('Mensagem em preco-atualizado não é um JSON válido:', err);
        return;
      }

      const parsed = precoAtualizadoEventSchema.safeParse(payload);
      if (!parsed.success) {
        console.error('Evento preco-atualizado com formato inesperado:', parsed.error.message);
        return;
      }

      io.emit('preco:atualizado', parsed.data.dados);
    },
  });

  return consumer;
}
