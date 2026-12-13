import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Assina o JWT de sessão.
 * O token contém apenas o identificador do usuário (dado mínimo necessário).
 */
export function signSessionToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: `${env.jwtExpiresInDays}d`,
  });
}
