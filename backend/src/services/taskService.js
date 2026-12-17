import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";
import * as projectService from "./projectService.js";

// Define quando a tarefa foi concluída
const completion = (status, previous) =>
  status === "DONE" ? previous || new Date() : null;

async function prepare(userId, data) {
  // Impede usar o projeto de outro usuário
  if (data.projectId) await projectService.getById(userId, data.projectId);

  return {
    ...data,
    startDate: data.startDate && new Date(data.startDate),
    dueDate: data.dueDate && new Date(data.dueDate),
  };
}

export const list = (userId, projectId) =>
  prisma.task.findMany({
    where: { userId, projectId },
    orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
    include: { checklistItems: { orderBy: { id: "asc" } } },
  });

export async function getById(userId, id) {
  const task = Number.isSafeInteger(id) && (await prisma.task.findFirst({ where: { id, userId } }));
  if (!task) throw new HttpError(404, "Tarefa não encontrada.");
  return task;
}

export async function create(userId, data) {
  const values = await prepare(userId, data);
  return prisma.task.create({
    data: { ...values, userId, completedAt: completion(data.status) },
  });
}

export async function update(userId, id, data) {
  const task = await getById(userId, id);
  const values = await prepare(userId, data);
  return prisma.task.update({
    where: { id },
    data: { ...values, completedAt: completion(data.status, task.completedAt) },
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