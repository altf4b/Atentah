import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

export const list = (userId) => prisma.tag.findMany({ where: { userId }, orderBy: { name: "asc" } });

async function checkOwner(userId, id) {
  const tag = Number.isSafeInteger(id) && (await prisma.tag.findFirst({ where: { id, userId } }));
  if (!tag) throw new HttpError(404, "Tag não encontrada.");
}

async function checkName(userId, name, id) {
  const other = await prisma.tag.findFirst({ where: { userId, name } });
  if (other && other.id !== id) throw new HttpError(409, "Você já tem uma tag com esse nome.");
}

export async function create(userId, data) {
  await checkName(userId, data.name);
  return prisma.tag.create({ data: { ...data, userId } });
}

export async function update(userId, id, data) {
  await checkOwner(userId, id);
  await checkName(userId, data.name, id);
  return prisma.tag.update({ where: { id }, data });
}

export async function remove(userId, id) {
  await checkOwner(userId, id);
  await prisma.tag.delete({ where: { id } });
}