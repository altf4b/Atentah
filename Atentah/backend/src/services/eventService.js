import { prisma } from '../config/prisma.js';
import { badRequest, notFound } from '../utils/AppError.js';
import { requireProjectOwner, requireTagsOwner } from '../utils/access.js';
import { formatDateOnly, fromLocalDateTimeString, toLocalDateTimeString } from '../utils/date.js';

const EVENT_INCLUDE = {
  project: { select: { id: true, name: true, color: true } },
  tags: { include: { tag: { select: { id: true, name: true, color: true } } } },
};

export function toEventDTO(event) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    // Instantes trafegam como hora local sem fuso (o backend roda em America/Sao_Paulo)
    startAt: toLocalDateTimeString(event.startAt),
    endAt: toLocalDateTimeString(event.endAt),
    allDay: event.allDay,
    color: event.color,
    projectId: event.projectId,
    project: event.project ?? null,
    tags: (event.tags ?? []).map((eventTag) => eventTag.tag),
    recurrenceType: event.recurrenceType,
    recurrenceInterval: event.recurrenceInterval,
    recurrenceDays: event.recurrenceDays
      ? event.recurrenceDays.split(',').map((day) => Number(day))
      : [],
    recurrenceUntil: formatDateOnly(event.recurrenceUntil),
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

export async function listEvents(userId, { start, end, projectId, tagId } = {}) {
  const where = { userId };

  if (projectId) where.projectId = Number(projectId);
  if (tagId) where.tags = { some: { tagId: Number(tagId) } };

  if (start && end) {
    where.OR = [
      { recurrenceType: 'NONE', startAt: { lte: new Date(`${end}T23:59:59`) }, endAt: { gte: new Date(`${start}T00:00:00`) } },
      { recurrenceType: { not: 'NONE' }, startAt: { lte: new Date(`${end}T23:59:59`) } },
    ];
  }

  const events = await prisma.event.findMany({
    where,
    include: EVENT_INCLUDE,
    orderBy: { startAt: 'asc' },
  });

  return events.map(toEventDTO);
}

export async function getEvent(userId, eventId) {
  const event = await prisma.event.findFirst({
    where: { id: eventId, userId },
    include: EVENT_INCLUDE,
  });
  if (!event) throw notFound('Evento não encontrado.');
  return toEventDTO(event);
}

/** Prepara os campos comuns de criação/edição. */
async function prepareData(userId, payload) {
  const { tagIds = [], recurrenceDays, ...data } = payload;

  if (data.projectId) await requireProjectOwner(userId, data.projectId);
  await requireTagsOwner(userId, tagIds);

  const startAt = fromLocalDateTimeString(data.startAt);
  const endAt = fromLocalDateTimeString(data.endAt);
  if (endAt < startAt) throw badRequest('O término deve ser posterior ao início.');

  return {
    ...data,
    startAt,
    endAt,
    recurrenceDays:
      data.recurrenceType === 'WEEKLY' && recurrenceDays?.length
        ? [...new Set(recurrenceDays)].sort().join(',')
        : null,
    recurrenceUntil: data.recurrenceUntil ? new Date(`${data.recurrenceUntil}T00:00:00.000Z`) : null,
    tagIds,
  };
}

export async function createEvent(userId, payload) {
  const { tagIds, ...data } = await prepareData(userId, payload);

  const event = await prisma.event.create({
    data: {
      userId,
      projectId: data.projectId ?? null,
      title: data.title,
      description: data.description ?? null,
      startAt: data.startAt,
      endAt: data.endAt,
      allDay: data.allDay,
      color: data.color,
      recurrenceType: data.recurrenceType,
      recurrenceInterval: data.recurrenceInterval,
      recurrenceDays: data.recurrenceDays,
      recurrenceUntil: data.recurrenceUntil,
      ...(tagIds.length ? { tags: { create: tagIds.map((tagId) => ({ tagId })) } } : {}),
    },
    include: EVENT_INCLUDE,
  });

  return toEventDTO(event);
}

export async function updateEvent(userId, eventId, payload) {
  const exists = await prisma.event.findFirst({ where: { id: eventId, userId }, select: { id: true } });
  if (!exists) throw notFound('Evento não encontrado.');

  const { tagIds, ...data } = await prepareData(userId, payload);

  const event = await prisma.event.update({
    where: { id: eventId },
    data: {
      projectId: data.projectId ?? null,
      title: data.title,
      description: data.description ?? null,
      startAt: data.startAt,
      endAt: data.endAt,
      allDay: data.allDay,
      color: data.color,
      recurrenceType: data.recurrenceType,
      recurrenceInterval: data.recurrenceInterval,
      recurrenceDays: data.recurrenceDays,
      recurrenceUntil: data.recurrenceUntil,
      tags: { deleteMany: {}, create: tagIds.map((tagId) => ({ tagId })) },
    },
    include: EVENT_INCLUDE,
  });

  return toEventDTO(event);
}

export async function deleteEvent(userId, eventId) {
  const result = await prisma.event.deleteMany({ where: { id: eventId, userId } });
  if (result.count === 0) throw notFound('Evento não encontrado.');
}
