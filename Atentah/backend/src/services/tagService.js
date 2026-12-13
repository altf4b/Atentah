import { prisma } from '../config/prisma.js';
import { AppError, notFound } from '../utils/AppError.js';

export async function listTags(userId) {
  const tags = await prisma.tag.findMany({
    where: { userId },
    include: { _count: { select: { tasks: true } } },
    orderBy: { name: 'asc' },
  });

  return tags.map(({ _count, ...tag }) => ({ ...tag, taskCount: _count.tasks }));
}

export async function createTag(userId, data) {
  // Nome único por usuário (validação também existe no banco: @@unique)
  const existing = await prisma.tag.findFirst({
    where: { userId, name: { equals: data.name } },
    select: { id: true },
  });
  if (existing) {
    throw new AppError(409, 'Já existe uma etiqueta com este nome.');
  }

  return prisma.tag.create({
    data: { userId, name: data.name, color: data.color },
  });
}

export async function updateTag(userId, tagId, data) {
  const result = await prisma.tag.updateMany({
    where: { id: tagId, userId },
    data: { name: data.name, color: data.color },
  });
  if (result.count === 0) throw notFound('Etiqueta não encontrada.');

  return prisma.tag.findUnique({ where: { id: tagId } });
}

export async function deleteTag(userId, tagId) {
  const result = await prisma.tag.deleteMany({ where: { id: tagId, userId } });
  if (result.count === 0) throw notFound('Etiqueta não encontrada.');
}
