import { describe, expect, it } from 'vitest';
import { precoAtualizadoEventSchema } from './events';

const eventoValido = {
  evento: 'preco-atualizado',
  eventId: 'a1b2c3',
  ocorridoEm: '2026-07-02T12:00:00.000Z',
  dados: {
    postoId: 'posto-1',
    nomePosto: 'Posto Teste',
    bairro: 'Centro',
    cidade: 'Recife',
    latitude: -8.05,
    longitude: -34.9,
    combustivel: 'GASOLINA_COMUM',
    valor: 5.79,
    reportadoPor: 'user-1',
    atualizadoEm: '2026-07-02T12:00:00.000Z',
  },
};

describe('precoAtualizadoEventSchema', () => {
  it('aceita um evento válido', () => {
    const parsed = precoAtualizadoEventSchema.safeParse(eventoValido);
    expect(parsed.success).toBe(true);
  });

  it('rejeita evento com combustível fora do enum', () => {
    const invalido = { ...eventoValido, dados: { ...eventoValido.dados, combustivel: 'ALCOOL' } };
    const parsed = precoAtualizadoEventSchema.safeParse(invalido);
    expect(parsed.success).toBe(false);
  });

  it('rejeita evento sem o campo dados', () => {
    const { dados, ...semDados } = eventoValido;
    const parsed = precoAtualizadoEventSchema.safeParse(semDados);
    expect(parsed.success).toBe(false);
  });
});
