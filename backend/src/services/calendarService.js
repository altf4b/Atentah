import * as holidayService from "./holidayService.js";
import { prisma } from "../config/database.js";
import { occurrences } from "../utils/recurrence.js";

const day = (date) => date.toISOString().slice(0, 10);

async function getHolidays(start, end) {
  const first = start.getUTCFullYear();
  const last = new Date(end.getTime() - 1).getUTCFullYear();

  for (let year = first; year <= last; year++) {
    await holidayService.sync(year).catch((err) => console.error(err.message));
  }

  const holidays = await prisma.holiday.findMany({ where: { date: { gte: start, lt: end } } });
  return holidays.map((h) => ({
    id: `holiday-${h.id}`,
    type: "holiday",
    title: h.name,
    start: day(h.date),
    allDay: true,
  }));
}

export async function getEntries(userId, start, end) {
  const [events, tasks] = await Promise.all([
    prisma.event.findMany({ where: { userId, startDate: { lt: end } }, include: { tags: true } }),
    prisma.task.findMany({ where: { userId, dueDate: { gte: start, lt: end } }, include: { tags: true } }),
  ]);

  const eventEntries = events.flatMap((event) =>
    occurrences(event, start, end).map((o) => ({
      id: `event-${event.id}-${o.start.getTime()}`,
      type: "event",
      sourceId: event.id,
      title: event.title,
      start: event.allDay ? day(o.start) : o.start.toISOString(),
      end: event.allDay ? day(o.end) : o.end.toISOString(),
      allDay: event.allDay,
      color: event.color,
      projectId: event.projectId,
      tagIds: event.tags.map((t) => t.id),
    }))
  );

  const deadlines = tasks.map((task) => ({
    id: `task-${task.id}`,
    type: "deadline",
    sourceId: task.id,
    title: task.title,
    start: day(task.dueDate),
    allDay: true,
    projectId: task.projectId,
    tagIds: task.tags.map((t) => t.id),
  }));

  return [...eventEntries, ...deadlines, ...(await getHolidays(start, end))];
}