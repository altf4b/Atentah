import { prisma } from '../config/prisma.js';
import { badRequest } from '../utils/AppError.js';
import { expandOccurrences } from '../utils/recurrence.js';
import { formatDateOnly, parseDateOnly, toLocalDateTimeString } from '../utils/date.js';
import { ensureYear } from './holidayService.js';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Visão combinada do calendário para um intervalo.
 *
 * Devolve quatro origens distintas (sem duplicar registros no banco):
 *  - events:         eventos do usuário, com recorrência já expandida
 *  - taskDeadlines:  prazos de tarefas (continuam sendo tarefas)
 *  - holidays:       feriados nacionais vindos da BrasilAPI (cache global)
 *  - holidaysError:  mensagem quando a importação falhou (o calendário não quebra)
 */
export async function getCalendarRange(userId, { start, end, projectId, tagIds } = {}) {
  if (!DATE_ONLY.test(start ?? '') || !DATE_ONLY.test(end ?? '')) {
    throw badRequest('Informe o período no formato AAAA-MM-DD (parâmetros start e end).');
  }
  if (start > end) throw badRequest('A data inicial não pode ser posterior à data final.');

  const rangeStart = new Date(`${start}T00:00:00`);
  const rangeEnd = new Date(`${end}T23:59:59.999`);

  const tags = String(tagIds ?? '')
    .split(',')
    .map((value) => Number(value.trim()))
    .filter(Number.isInteger);

  // ---------------------------- Eventos ------------------------------------
  const rawEvents = await prisma.event.findMany({
    where: {
      userId,
      ...(projectId ? { projectId: Number(projectId) } : {}),
      ...(tags.length ? { tags: { some: { tagId: { in: tags } } } } : {}),
      OR: [
        { recurrenceType: 'NONE', startAt: { lte: rangeEnd }, endAt: { gte: rangeStart } },
        { recurrenceType: { not: 'NONE' }, startAt: { lte: rangeEnd } },
      ],
    },
    include: { project: { select: { id: true, name: true, color: true } } },
  });

  const events = [];
  for (const event of rawEvents) {
    const occurrences = expandOccurrences(event, rangeStart, rangeEnd);

    occurrences.forEach((occurrence, index) => {
      events.push({
        // Id único por ocorrência (o FullCalendar exige)
        id: `event-${event.id}-${index}`,
        source: 'event',
        eventId: event.id,
        title: event.title,
        start: event.allDay ? formatDateOnly(occurrence.start) : toLocalDateTimeString(occurrence.start),
        end: event.allDay ? formatDateOnly(occurrence.end) : toLocalDateTimeString(occurrence.end),
        allDay: event.allDay,
        color: event.color,
        projectId: event.projectId,
        project: event.project,
        recurring: event.recurrenceType !== 'NONE',
      });
    });
  }

  // ------------------------- Prazos de tarefas ------------------------------
  const tasks = await prisma.task.findMany({
    where: {
      userId,
      status: { not: 'DONE' },
      dueDate: { gte: parseDateOnly(start), lte: parseDateOnly(end) },
      ...(projectId ? { projectId: Number(projectId) } : {}),
      ...(tags.length ? { tags: { some: { tagId: { in: tags } } } } : {}),
    },
    include: { project: { select: { id: true, name: true, color: true } } },
    orderBy: { dueDate: 'asc' },
  });

  const taskDeadlines = tasks.map((task) => ({
    id: `task-${task.id}`,
    source: 'task',
    taskId: task.id,
    title: task.title,
    start: formatDateOnly(task.dueDate),
    allDay: true,
    status: task.status,
    priority: task.priority,
    projectId: task.projectId,
    project: task.project,
  }));

  // ----------------------------- Feriados ----------------------------------
  const years = [...new Set([start.slice(0, 4), end.slice(0, 4)])].map(Number);
  let holidaysError = null;

  for (const year of years) {
    try {
      await ensureYear(year);
    } catch (error) {
      holidaysError = error.message ?? 'Não foi possível carregar os feriados agora.';
    }
  }

  const holidayRows = await prisma.holiday.findMany({
    where: { date: { gte: parseDateOnly(start), lte: parseDateOnly(end) } },
    orderBy: { date: 'asc' },
  });

  const holidays = holidayRows.map((holiday) => ({
    id: `holiday-${holiday.id}`,
    source: 'holiday',
    title: holiday.name,
    start: formatDateOnly(holiday.date),
    allDay: true,
  }));

  return { range: { start, end }, events, taskDeadlines, holidays, holidaysError };
}
