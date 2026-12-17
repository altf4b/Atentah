import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";

const url = new URL(process.env.DATABASE_URL);
const isLocal = ["localhost", "127.0.0.1"].includes(url.hostname);
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.slice(1),
  // Local: sem SSL. Online: conexão criptografada e certificado verificado
  ssl: !isLocal,
  allowPublicKeyRetrieval: isLocal,
});

export const prisma = new PrismaClient({ adapter });