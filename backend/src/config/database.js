import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";

const url = new URL(process.env.DATABASE_URL);
const isLocal = ["localhost", "127.0.0.1"].includes(url.hostname);
const database = url.pathname.slice(1);

// Mostra para onde a API está conectando (sem usuário e senha)
console.log(`Banco: ${url.hostname}:${url.port || 3306}/${database}`);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database,
  ssl: !isLocal,
  allowPublicKeyRetrieval: isLocal,
  connectTimeout: 10000,
});

export const prisma = new PrismaClient({ adapter });