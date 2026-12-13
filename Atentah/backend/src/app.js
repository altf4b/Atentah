import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import routes from './routes/index.js';
import { originCheck } from './middlewares/originCheck.js';
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';
import { healthCheck } from './controllers/healthController.js';

export function createApp() {
  const app = express();

  // Necessário para rate limit/HTTPS atrás do proxy do Render/Vercel
  if (env.isProduction) app.set('trust proxy', 1);

  // Cabeçalhos de segurança
  app.use(helmet());

  // CORS restritivo: apenas a origem do frontend, com credenciais
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  // Proteção CSRF complementar (Origin em métodos que alteram dados)
  app.use(originCheck);

  // Alias de compatibilidade: GET /api/health
  app.get('/api/health', healthCheck);

  // Rotas versionadas
  app.use('/api/v1', routes);

  // 404 e tratamento centralizado de erros (sempre por último)
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
