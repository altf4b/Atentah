import { prisma } from "../config/database.js";
import { occurrences } from "../utils/recurrence.js";

const day = (date) => date.toISOString().slice(0, 10);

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

  return [...eventEntries, ...deadlines];
}