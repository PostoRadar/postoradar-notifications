import cors from 'cors';
import express, { type Application } from 'express';

export function createApp(): Application {
  const app = express();

  app.use(cors());
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', servico: 'postoradar-notifications' });
  });

  return app;
}
