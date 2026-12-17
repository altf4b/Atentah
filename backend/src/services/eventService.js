import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";
import * as projectService from "./projectService.js";

const include = { tags: true };

async function prepare(userId, { tagIds, ...data }) {
  if (data.projectId) await projectService.getById(userId, data.projectId);

  const owned = await prisma.tag.count({ where: { userId, id: { in: tagIds } } });
  if (owned !== new Set(tagIds).size) throw new HttpError(404, "Tag não encontrada.");

  const values = {
    ...data,
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
    recurrenceUntil: data.recurrenceUntil && new Date(data.recurrenceUntil),
  };
  return { values, tags: tagIds.map((id) => ({ id })) };
}

export const list = (userId) =>
  prisma.event.findMany({ where: { userId }, orderBy: { startDate: "asc" }, include });

export async function getById(userId, id) {
  const event = Number.isSafeInteger(id) &&
    (await prisma.event.findFirst({ where: { id, userId }, include }));
  if (!event) throw new HttpError(404, "Evento não encontrado.");
  return event;
}

export async function create(userId, data) {
  const { values, tags } = await prepare(userId, data);
  return prisma.event.create({ data: { ...values, userId, tags: { connect: tags } } });
}

export async function update(userId, id, data) {
  await getById(userId, id);
  const { values, tags } = await prepare(userId, data);
  return prisma.event.update({ where: { id }, data: { ...values, tags: { set: tags } } });
}

export async function remove(userId, id) {
  await getById(userId, id);
  await prisma.event.delete({ where: { id } });
}