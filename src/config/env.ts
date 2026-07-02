import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3335),
  // Brokers Kafka separados por vírgula, consumidos para o tópico preco-atualizado.
  KAFKA_BROKERS: z.string().default('localhost:9092'),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  console.error(`Variáveis de ambiente inválidas:\n${issues}`);
  process.exit(1);
}

export const env = parsed.data;
