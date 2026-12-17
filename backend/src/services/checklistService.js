import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";
import * as taskService from "./taskService.js";

// O item pertence ao usuário se a tarefa for de sua autoria. A função retorna o item se ele existir e pertencer ao usuário, caso contrário lança um erro 404. 
async function getItem(userId, id) {
  const item = Number.isSafeInteger(id) &&
    (await prisma.checklistItem.findFirst({ where: { id, task: { userId } } }));
  if (!item) throw new HttpError(404, "Item não encontrado.");
  return item;
}

export async function create(userId, taskId, { title }) {
  await taskService.getById(userId, taskId);
  return prisma.checklistItem.create({ data: { taskId, title } });
}

export async function update(userId, id, { title }) {
  await getItem(userId, id);
  return prisma.checklistItem.update({ where: { id }, data: { title } });
}

export async function toggle(userId, id) {
  const item = await getItem(userId, id);
  return prisma.checklistItem.update({ where: { id }, data: { completed: !item.completed } });
}

export async function remove(userId, id) {
  await getItem(userId, id);
  await prisma.checklistItem.delete({ where: { id } });
}