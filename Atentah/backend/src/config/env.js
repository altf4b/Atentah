import 'dotenv/config';

/**
 * Configuração central de ambiente.
 * A API falha ao iniciar (fail fast) se algum valor essencial estiver ausente,
 * em vez de quebrar no meio de uma requisição.
 */
function required(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) {
    throw new Error(
      `Variável de ambiente ausente: ${name}. Copie backend/.env.example para backend/.env e preencha.`
    );
  }
  return String(value).trim();
}

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const nodeEnv = process.env.NODE_ENV ?? 'development';

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: toNumber(process.env.PORT, 3000),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresInDays: toNumber(process.env.JWT_EXPIRES_IN_DAYS, 7),
  bcryptRounds: toNumber(process.env.BCRYPT_ROUNDS, 12),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  // Nome do cookie de sessão (HttpOnly)
  cookieName: 'atentah_token',
  timezone: process.env.TZ ?? 'America/Sao_Paulo',
};

if (env.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres.');
}

// Garante o fuso padrão do projeto (regra de datas do Atentah)
process.env.TZ = env.timezone;
