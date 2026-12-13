import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

const app = createApp();

async function start() {
  try {
    // Valida a conexão com o MySQL antes de aceitar requisições
    await prisma.$connect();
    console.log('[atentah] Conexão com o MySQL estabelecida.');

    const server = app.listen(env.port, () => {
      console.log(`[atentah] API rodando em http://localhost:${env.port}/api/v1`);
      console.log(`[atentah] Ambiente: ${env.nodeEnv} | Fuso: ${env.timezone}`);
    });

    // Encerramento limpo (Ctrl+C, deploy, restart)
    const shutdown = async (signal) => {
      console.log(`\n[atentah] ${signal} recebido. Encerrando...`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[atentah] Falha ao iniciar o servidor:', error.message);
    console.error('Verifique se o MySQL está rodando e se DATABASE_URL está correta.');
    process.exit(1);
  }
}

start();
