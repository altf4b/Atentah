import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

const DAY = 86400000;
const text = (date) => date.toISOString().slice(0, 10);
// "Hoje" e datas no horário de Brasília (UTC-3)
const localDate = (date) => text(new Date(date.getTime() - 3 * 60 * 60 * 1000));

const include = { items: { include: { days: true, logs: true }, orderBy: { startTime: "asc" } } };

function format({ items, ...routine }) {
  const today = localDate(new Date());
  const from = text(new Date(new Date(today).getTime() - 29 * DAY));
  let scheduled = 0;
  let done = 0;

  const result = items.map(({ days, logs, ...item }) => {
    const weekdays = days.map((d) => d.dayOfWeek).sort();
    const completed = new Set(logs.filter((l) => l.completed).map((l) => text(l.date)));
    const created = localDate(item.createdAt);

    for (let time = Date.parse(from); time <= Date.parse(today); time += DAY) {
      const date = text(new Date(time));
      if (date < created || !weekdays.includes(new Date(time).getUTCDay())) continue;
      scheduled++;
      if (completed.has(date)) done++;
    }

    return {
      ...item,
      days: weekdays,
      scheduledToday: weekdays.includes(new Date(today).getUTCDay()),
      doneToday: completed.has(today),
    };
  });

  const consistency = scheduled ? Math.round((done / scheduled) * 100) : 0;
  return { ...routine, items: result, consistency, today };
}

async function find(userId, id) {
  const routine = Number.isSafeInteger(id) &&
    (await prisma.routine.findFirst({ where: { id, userId }, include }));
  if (!routine) throw new HttpError(404, "Rotina não encontrada.");
  return routine;
}

const itemData = ({ title, startTime, endTime, days }) => ({
  title,
  startTime,
  endTime,
  type: startTime ? "SCHEDULED" : "HABIT",
  frequency: days.length === 7 ? "DAILY" : "WEEKLY",
});

const dayData = (days) => days.map((dayOfWeek) => ({ dayOfWeek }));

const newItem = (item) => ({ ...itemData(item), days: { create: dayData(item.days) } });

export async function list(userId) {
  const routines = await prisma.routine.findMany({ where: { userId }, include, orderBy: { createdAt: "asc" } });
  return routines.map(format);
}

export const getById = async (userId, id) => format(await find(userId, id));

export async function create(userId, { items, ...data }) {
  const routine = await prisma.routine.create({
    data: { ...data, userId, items: { create: items.map(newItem) } },
    include,
  });
  return format(routine);
}

export async function update(userId, id, { items, ...data }) {
  const current = await find(userId, id);
  const existing = items.filter((i) => i.id);

  if (existing.some((i) => !current.items.some((c) => c.id === i.id))) {
    throw new HttpError(404, "Atividade não encontrada.");
  }

  // Atividades mantidas conservam o histórico
  const routine = await prisma.routine.update({
    where: { id },
    data: {
      ...data,
      items: {
        deleteMany: { id: { notIn: existing.map((i) => i.id) } },
        update: existing.map((i) => ({
          where: { id: i.id },
          data: { ...itemData(i), days: { deleteMany: {}, create: dayData(i.days) } },
        })),
        create: items.filter((i) => !i.id).map(newItem),
      },
    },
    include,
  });
  return format(routine);
}

export async function remove(userId, id) {
  await find(userId, id);
  await prisma.routine.delete({ where: { id } });
}

export async function complete(userId, itemId, { date, completed }) {
  const item = Number.isSafeInteger(itemId) &&
    (await prisma.routineItem.findFirst({ where: { id: itemId, routine: { userId } }, include: { days: true } }));
  if (!item) throw new HttpError(404, "Atividade não encontrada.");

  const day = new Date(date);
  const valid = date <= localDate(new Date()) && date >= localDate(item.createdAt) &&
    item.days.some((d) => d.dayOfWeek === day.getUTCDay());
  if (!valid) throw new HttpError(422, "Esta atividade não está agendada para essa data.");

  const values = { completed, completedAt: completed ? new Date() : null };
  return prisma.routineLog.upsert({
    where: { routineItemId_date: { routineItemId: itemId, date: day } },
    create: { routineItemId: itemId, date: day, ...values },
    update: values,
  });
}

export async function history(userId, id) {
  await find(userId, id);
  return prisma.routineLog.findMany({
    where: { item: { routineId: id } },
    orderBy: { date: "desc" },
    take: 500,
  });
}