import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { unauthorized } from '../utils/AppError.js';

/**
 * Middleware de autenticação.
 * 1. lê o JWT do cookie HttpOnly
 * 2. valida a assinatura e a expiração
 * 3. carrega o usuário no banco
 * 4. disponibiliza req.userId e req.user para os controllers
 *
 * Nenhuma rota deve confiar em userId vindo do corpo/URL da requisição.
 */
export async function authMiddleware(req, _res, next) {
  try {
    const token = req.cookies?.[env.cookieName];

    if (!token) {
      throw unauthorized('Sessão não encontrada. Faça login para continuar.');
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      throw unauthorized('Sessão inválida ou expirada. Faça login novamente.');
    }

    const userId = Number(payload?.sub);
    if (!Number.isInteger(userId)) {
      throw unauthorized('Sessão inválida. Faça login novamente.');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    if (!user) {
      throw unauthorized('Sessão inválida. Faça login novamente.');
    }

    req.userId = user.id;
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
