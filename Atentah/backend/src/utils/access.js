import { prisma } from '../config/prisma.js';
import { AppError, notFound } from './AppError.js';

/**
 * Verificações de propriedade reutilizadas pelos services.
 * O Prisma não sabe "de quem é" uma FK: quem garante isso é o backend.
 */

/** Converte ":id" da URL em inteiro positivo (400 se inválido). */
export function parseIdParam(value, label = 'registro') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, `Identificador de ${label} inválido.`);
  }
  return id;
}

/** Garante que o projeto existe e pertence ao usuário. */
export async function requireProjectOwner(userId, projectId) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
    select: { id: true },
  });
  if (!project) throw notFound('Projeto não encontrado.');
  return project.id;
}

/** Garante que TODAS as etiquetas informadas pertencem ao usuário. */
export async function requireTagsOwner(userId, tagIds = []) {
  const unique = [...new Set(tagIds.map(Number).filter(Number.isInteger))];
  if (unique.length === 0) return [];

  const found = await prisma.tag.findMany({
    where: { id: { in: unique }, userId },
    select: { id: true },
  });

  if (found.length !== unique.length) {
    throw notFound('Etiqueta não encontrada.');
  }
  return unique;
}

/** Garante que a tarefa pertence ao usuário (com os campos pedidos). */
export async function requireTaskOwner(userId, taskId, select = { id: true }) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId }, select });
  if (!task) throw notFound('Tarefa não encontrada.');
  return task;
}
