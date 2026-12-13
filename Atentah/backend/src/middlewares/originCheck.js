import { env } from '../config/env.js';
import { forbidden } from '../utils/AppError.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Proteção CSRF complementar ao cookie SameSite=Lax.
 * Rejeita operações que alteram dados vindas de outra origem.
 *
 * Requisições sem cabeçalho Origin (curl, Postman, health check) são permitidas,
 * pois não carregam cookie de navegador.
 */
export function originCheck(req, _res, next) {
  if (!MUTATING_METHODS.has(req.method)) return next();

  const origin = req.headers.origin;
  if (!origin) return next();

  const allowed = [env.frontendUrl];
  // Mesma origem (quando o frontend usa proxy/reverse proxy na produção)
  if (req.headers.host) allowed.push(`${req.protocol}://${req.headers.host}`);

  if (!allowed.includes(origin)) {
    return next(forbidden('Origem não permitida para esta operação.'));
  }

  return next();
}
