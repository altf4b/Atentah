import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

export const list = (userId, isArchived) =>
  prisma.project.findMany({ where: { userId, isArchived }, orderBy: { createdAt: "desc" } });
// Todas as consultas filtram por userId, para ninguém acessar projetos alheios.
export async function getById(userId, id) {
  const project = Number.isSafeInteger(id) && (await prisma.project.findFirst({ where: { id, userId } }));
  if (!project) throw new HttpError(404, "Projeto não encontrado.");
  return project;
}

export const create = (userId, data) => prisma.project.create({ data: { ...data, userId } });

export async function update(userId, id, data) {
  await getById(userId, id);
  return prisma.project.update({ where: { id }, data });
}

export async function remove(userId, id) {
  await getById(userId, id);
  await prisma.project.delete({ where: { id } });
}