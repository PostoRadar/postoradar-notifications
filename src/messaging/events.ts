import { z } from 'zod';

// Tópico Kafka publicado pela postoradar-api quando um preço é atualizado.
// Este serviço só consome — o contrato é o mesmo definido em
// postoradar-api/src/messaging/events.ts (duplicado aqui por não haver
// como importar entre repositórios distintos).
export const TOPICO_PRECO_ATUALIZADO = 'preco-atualizado';

export const combustivelSchema = z.enum([
  'GASOLINA_COMUM',
  'GASOLINA_ADITIVADA',
  'ETANOL',
  'DIESEL',
  'DIESEL_S10',
  'GNV',
]);

export const precoAtualizadoEventSchema = z.object({
  evento: z.literal(TOPICO_PRECO_ATUALIZADO),
  eventId: z.string(),
  ocorridoEm: z.string(),
  dados: z.object({
    postoId: z.string(),
    nomePosto: z.string(),
    bairro: z.string(),
    cidade: z.string(),
    latitude: z.number(),
    longitude: z.number(),
    combustivel: combustivelSchema,
    valor: z.number(),
    reportadoPor: z.string(),
    atualizadoEm: z.string(),
  }),
});

export type PrecoAtualizadoEvent = z.infer<typeof precoAtualizadoEventSchema>;
