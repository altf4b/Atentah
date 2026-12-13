import { env } from '../config/env.js';
import { sessionCookieOptions, clearSessionCookieOptions } from '../utils/cookies.js';
import { signSessionToken } from '../utils/token.js';
import { toPublicUser } from '../utils/serializers.js';
import { AppError } from '../utils/AppError.js';
import { authenticateUser, createUser, findUserById } from '../services/authService.js';

/**
 * Controllers: recebem a requisição, chamam o service e devolvem a resposta.
 * Não contêm regra de negócio.
 */

/** POST /api/v1/auth/register */
export async function register(req, res, next) {
  try {
    const user = await createUser(req.body);

    // Autentica automaticamente após o cadastro
    res.cookie(env.cookieName, signSessionToken(user.id), sessionCookieOptions());

    return res.status(201).json({
      success: true,
      message: 'Conta criada com sucesso.',
      data: { user: toPublicUser(user) },
    });
  } catch (error) {
    return next(error);
  }
}

/** POST /api/v1/auth/login */
export async function login(req, res, next) {
  try {
    const user = await authenticateUser(req.body);

    res.cookie(env.cookieName, signSessionToken(user.id), sessionCookieOptions());

    return res.status(200).json({
      success: true,
      message: 'Login realizado com sucesso.',
      data: { user: toPublicUser(user) },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/v1/auth/logout
 * Público e idempotente: sempre limpa o cookie, mesmo com sessão expirada.
 */
export async function logout(_req, res) {
  res.clearCookie(env.cookieName, clearSessionCookieOptions());
  return res.status(204).send();
}

/** GET /api/v1/auth/me (rota protegida) */
export async function me(req, res, next) {
  try {
    const user = await findUserById(req.userId);
    if (!user) throw new AppError(401, 'Sessão inválida. Faça login novamente.');

    return res.status(200).json({
      success: true,
      message: 'Usuário autenticado.',
      data: { user: toPublicUser(user) },
    });
  } catch (error) {
    return next(error);
  }
}
