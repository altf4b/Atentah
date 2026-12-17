const DAY = 24 * 60 * 60 * 1000;

function addMonths(date, months) {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(date.getUTCDate(), lastDay)); // ex.: dia 31 vira 30
  return result;
}

export function occurrences(event, rangeStart, rangeEnd) {
  const { recurrenceType: type, recurrenceInterval: interval, recurrenceUntil: until } = event;
  const offset = event.allDay ? 0 : 3 * 60 * 60 * 1000; // horário de Brasília (UTC-3)
  const base = new Date(event.startDate.getTime() - offset);
  const duration = event.endDate - event.startDate + (event.allDay ? DAY : 0);
  const result = [];

  for (let n = 0; n < 10000; n++) {
    const step = n * interval;
    let local = base;
    if (type === "DAILY") local = new Date(base.getTime() + step * DAY);
    if (type === "WEEKLY") local = new Date(base.getTime() + step * 7 * DAY);
    if (type === "MONTHLY") local = addMonths(base, step);
    if (type === "YEARLY") local = addMonths(base, step * 12);

    const start = new Date(local.getTime() + offset);
    if (start >= rangeEnd || (until && local.getTime() >= until.getTime() + DAY)) break;

    const end = new Date(start.getTime() + duration);
    if (end > rangeStart || start >= rangeStart) result.push({ start, end });
    if (type === "NONE") break;
  }
  return result;
}
// Um evento repetido é salvo uma vez. As ocorrências são calculadas na hora da consulta.