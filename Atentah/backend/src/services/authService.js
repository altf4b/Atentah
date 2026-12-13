import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { conflict, unauthorized } from '../utils/AppError.js';

/**
 * Regras de negócio da autenticação.
 * Este arquivo não conhece req/res: recebe dados, devolve dados.
 */

/** Cria o usuário e suas configurações iniciais em uma única transação. */
export async function createUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw conflict('Já existe uma conta com este e-mail.', [
      { field: 'email', message: 'Este e-mail já está cadastrado.' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);

  const user = await prisma.user.create({
    data: {
      name,
      email: normalizedEmail,
      passwordHash,
      // Preferências iniciais criadas junto com a conta
      settings: { create: {} },
    },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  return user;
}

/**
 * Valida credenciais.
 * A mesma mensagem é usada para e-mail inexistente e senha incorreta,
 * evitando revelar quais e-mails existem na base.
 */
export async function authenticateUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true, name: true, email: true, createdAt: true, passwordHash: true },
  });

  const invalid = unauthorized('E-mail ou senha incorretos.');

  if (!user) {
    // Compara contra um hash descartável para manter o tempo de resposta parecido.
    // Isso evita que alguém descubra e-mails cadastrados medindo o tempo da resposta.
    const DUMMY_HASH = '$2b$12$abcdefghijklmnopqrstuvABCDEFGHIJKLMNOPQRSTUVWXYZ01234';
    try {
      await bcrypt.compare(password, DUMMY_HASH);
    } catch {
      /* hash descartável: qualquer resultado é irrelevante aqui */
    }
    throw invalid;
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) throw invalid;

  const { passwordHash: _ignored, ...publicUser } = user;
  return publicUser;
}

export async function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, createdAt: true },
  });
}
