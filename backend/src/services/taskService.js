import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";
import * as projectService from "./projectService.js";
// Define quando a tarefa foi concluída

const completion = (status, previous) =>
  status === "DONE" ? previous || new Date() : null;

const include = {
  checklistItems: { orderBy: { id: "asc" } },
  tags: { orderBy: { name: "asc" } },
};

// Valida os vínculos e separa as tags dos outros campos
async function prepare(userId, { tagIds, ...data }) {
    // Impede usar o projeto de outro usuário
  if (data.projectId) await projectService.getById(userId, data.projectId);

  const owned = await prisma.tag.count({ where: { userId, id: { in: tagIds } } });
  if (owned !== new Set(tagIds).size) throw new HttpError(404, "Tag não encontrada.");

  const values = {
    ...data,
    startDate: data.startDate && new Date(data.startDate),
    dueDate: data.dueDate && new Date(data.dueDate),
  };
  return { values, tags: tagIds.map((id) => ({ id })) };
}

export const list = (userId, projectId) =>
  prisma.task.findMany({
    where: { userId, projectId },
    orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
    include,
  });

export async function getById(userId, id) {
  const task = Number.isSafeInteger(id) &&
    (await prisma.task.findFirst({ where: { id, userId }, include }));
  if (!task) throw new HttpError(404, "Tarefa não encontrada.");
  return task;
}

export async function create(userId, data) {
  const { values, tags } = await prepare(userId, data);
  return prisma.task.create({
    data: { ...values, userId, completedAt: completion(data.status), tags: { connect: tags } },
  });
}

export async function update(userId, id, data) {
  const task = await getById(userId, id);
  const { values, tags } = await prepare(userId, data);
  return prisma.task.update({
    where: { id },
    data: { ...values, completedAt: completion(data.status, task.completedAt), tags: { set: tags } },
  });
}

export async function updateStatus(userId, id, { status }) {
  const task = await getById(userId, id);
  return prisma.task.update({
    where: { id },
    data: { status, completedAt: completion(status, task.completedAt) },
  });
}

export async function remove(userId, id) {
  await getById(userId, id);
  await prisma.task.delete({ where: { id } });
}