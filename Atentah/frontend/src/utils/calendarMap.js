import { paletteOf } from './constants.js';

function addOneDay(dateOnly) {
  const [year, month, day] = String(dateOnly).slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Converte a resposta de GET /calendar nos eventos do FullCalendar.
 *
 * Atenção ao "end" de eventos de dia inteiro: aqui enviamos DATE-ONLY e o
 * FullCalendar trata o fim como EXCLUSIVO — por isso somamos 1 dia.
 */
export function toFullCalendarEntries(payload) {
  const events = (payload.events ?? []).map((event) => {
    const palette = paletteOf(event.color);
    return {
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.allDay && event.end ? addOneDay(event.end) : event.end,
      allDay: event.allDay,
      backgroundColor: palette.base,
      borderColor: palette.base,
      textColor: palette.ink,
      extendedProps: {
        kind: 'event',
        eventId: event.eventId,
        project: event.project,
        recurring: event.recurring,
      },
    };
  });

  const deadlines = (payload.taskDeadlines ?? []).map((task) => ({
    id: task.id,
    title: task.title,
    start: task.start,
    allDay: true,
    backgroundColor: '#FAF9F6',
    borderColor: '#7A756E',
    textColor: '#2C2A29',
    classNames: ['atentah-prazo'],
    extendedProps: {
      kind: 'task',
      taskId: task.taskId,
      projectId: task.projectId,
      priority: task.priority,
      status: task.status,
    },
  }));

  const holidays = (payload.holidays ?? []).map((holiday) => {
    const palette = paletteOf('olive');
    return {
      id: holiday.id,
      title: holiday.title,
      start: holiday.start,
      allDay: true,
      backgroundColor: palette.soft,
      borderColor: palette.base,
      textColor: palette.ink,
      classNames: ['atentah-feriado'],
      extendedProps: { kind: 'holiday' },
    };
  });

  return [...events, ...deadlines, ...holidays];
}

export { addOneDay };
