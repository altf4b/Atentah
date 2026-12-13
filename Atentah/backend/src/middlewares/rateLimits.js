import { rateLimit } from 'express-rate-limit';

/**
 * Limites simples em memória (suficiente para uma instância única).
 */
const jsonMessage = (message) => ({ success: false, message });

/** Login: 5 tentativas por IP a cada 15 minutos. */
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: jsonMessage('Muitas tentativas de login. Tente novamente em 15 minutos.'),
});

/** Cadastro: 10 contas por IP por hora. */
export const registerRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: jsonMessage('Muitas tentativas de cadastro. Tente novamente mais tarde.'),
});
