import { env } from '../config/env.js';

const MAX_AGE_MS = env.jwtExpiresInDays * 24 * 60 * 60 * 1000;

/**
 * Opções do cookie de sessão.
 * - HttpOnly: JavaScript da página não lê o token (proteção contra XSS).
 * - SameSite=Lax: o cookie não é enviado em POST de outros sites (proteção CSRF).
 * - Secure: apenas HTTPS em produção.
 * - Sem atributo Domain: o cookie pertence ao host que respondeu (funciona com o proxy).
 */
export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_MS,
  };
}

export function clearSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  };
}
