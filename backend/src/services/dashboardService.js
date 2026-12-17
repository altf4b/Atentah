import { prisma } from "../config/database.js";
import * as calendarService from "./calendarService.js";
import * as projectService from "./projectService.js";

const DAY = 86400000;
const text = (date) => date.toISOString().slice(0, 10);
// Data no horário de Brasília (UTC-3)
const localDate = (date) => text(new Date(date.getTime() - 3 * 60 * 60 * 1000));
const addDays = (date, n) => text(new Date(Date.parse(date) + n * DAY));
const entryDate = (value) => (value.length === 10 ? value : localDate(new Date(value)));

export async function summary(userId) {
  const [pending, done, projects] = await Promise.all([
    prisma.task.count({ where: { userId, status: { not: "DONE" } } }),
    prisma.task.count({ where: { userId, status: "DONE" } }),
    projectService.list(userId, false),
  ]);
  return { pending, done, projects };
}

export async function activity(userId) {
  const today = localDate(new Date());
  const from = addDays(today, -364);

  const [tasks, logs] = await Promise.all([
    prisma.task.findMany({
      where: { userId, completedAt: { gte: new Date(`${from}T03:00:00Z`) } },
      select: { completedAt: true },
    }),
    prisma.routineLog.findMany({
      where: { completed: true, date: { gte: new Date(from) }, item: { routine: { userId } } },
      select: { date: true },
    }),
  ]);

  const counts = {};
  const dates = [...tasks.map((t) => localDate(t.completedAt)), ...logs.map((l) => text(l.date))];
  for (const date of dates) counts[date] = (counts[date] || 0) + 1;

  return Array.from({ length: 365 }, (_, i) => {
    const date = addDays(from, i);
    return { date, count: counts[date] || 0 };
  });
}

export async function today(userId) {
  const date = localDate(new Date());

  const [entries, tasks] = await Promise.all([
    calendarService.getEntries(userId, new Date(addDays(date, -1)), new Date(addDays(date, 8))),
    prisma.task.findMany({
      where: { userId, status: { not: "DONE" }, dueDate: { lte: new Date(date) } },
      orderBy: { dueDate: "asc" },
      select: { id: true, title: true, dueDate: true, projectId: true },
    }),
  ]);

  const items = entries
    .map((e) => ({ id: e.id, type: e.type, title: e.title, date: entryDate(e.start), start: e.start }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));

  return {
    date,
    tasks,
    agenda: items.filter((e) => e.date === date && e.type !== "deadline"),
    upcoming: items.filter((e) => e.date > date && e.type !== "routine"),
  };
}