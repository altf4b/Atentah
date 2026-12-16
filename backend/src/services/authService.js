import bcrypt from "bcryptjs";
import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

// Apenas Campos que podem sair da API (nunca o hash)
const publicFields = { id: true, name: true, email: true };

export async function register({ name, email, password }) {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new HttpError(409, "Este e-mail já está cadastrado.");

  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.create({ data: { name, email, passwordHash }, select: publicFields });
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) throw new HttpError(401, "E-mail ou senha incorretos.");

  return { id: user.id, name: user.name, email: user.email };
}

export async function getById(id) {
  const user = await prisma.user.findUnique({ where: { id }, select: publicFields });
  if (!user) throw new HttpError(401, "Sessão inválida.");
  return user;
}