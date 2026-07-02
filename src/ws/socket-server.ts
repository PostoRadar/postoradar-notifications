import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';

/**
 * Sem autenticação: qualquer cliente conectado recebe as atualizações de
 * preço (UC08 — "Colaborador e qualquer cliente conectado").
 */
export function criarSocketServer(httpServer: HttpServer): Server {
  return new Server(httpServer, {
    cors: { origin: '*' },
  });
}
