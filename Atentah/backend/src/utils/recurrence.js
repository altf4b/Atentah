import {
  DAY_MS,
  diffInDays,
  eachDateOnly,
  formatDateOnly,
  isoWeekday,
  parseDateOnly,
} from './date.js';

const MAX_OCCURRENCES = 400;

/**
 * Expande um evento (possivelmente recorrente) dentro de um intervalo.
 * Retorna uma lista de ocorrências com início/fim como instantes (Date).
 *
 * Regras simples, suficientes para o projeto (sem RFC 5545):
 *  - DAILY:   a cada `interval` dias
 *  - WEEKLY:  nos dias de `recurrenceDays` (1..7) se informados; senão, no
 *             mesmo dia da semana do evento, a cada `interval` semanas
 *  - MONTHLY: mesmo dia do mês (meses sem o dia são simplesmente pulados)
 *  - YEARLY:  mesmo dia e mês
 *  - recurrenceUntil limita a série (inclusive)
 */
export function expandOccurrences(event, rangeStart, rangeEnd) {
  const type = event.recurrenceType ?? 'NONE';
  const durationMs = event.endAt.getTime() - event.startAt.getTime();

  if (type === 'NONE') {
    const overlaps = event.startAt <= rangeEnd && event.endAt >= rangeStart;
    return overlaps ? [{ start: event.startAt, end: event.endAt }] : [];
  }

  const firstDate = formatDateOnly(event.startAt);
  const untilStr = event.recurrenceUntil ? formatDateOnly(event.recurrenceUntil) : null;
  const interval = Math.max(1, event.recurrenceInterval ?? 1);
  const weekdays = (event.recurrenceDays ?? '')
    .split(',')
    .map((item) => Number(item.trim()))
    .filter((item) => item >= 1 && item <= 7);

  const startStr = formatDateOnly(rangeStart) > firstDate ? formatDateOnly(rangeStart) : firstDate;
  let endStr = formatDateOnly(rangeEnd);
  if (untilStr && untilStr < endStr) endStr = untilStr;

  if (endStr < startStr) return [];

  const [startYear, startMonth, startDay] = firstDate.split('-').map(Number);
  const occurrences = [];

  eachDateOnly(startStr, endStr, (candidate) => {
    if (occurrences.length >= MAX_OCCURRENCES) return;

    const candidateStr = formatDateOnly(candidate);
    const [year, month, day] = candidateStr.split('-').map(Number);
    const dayDiff = diffInDays(firstDate, candidateStr);
    let matches = false;

    if (type === 'DAILY') {
      matches = dayDiff % interval === 0;
    } else if (type === 'WEEKLY') {
      if (weekdays.length > 0) {
        matches = weekdays.includes(isoWeekday(candidateStr));
      } else {
        matches = candidate.getUTCDay() === parseDateOnly(firstDate).getUTCDay() && Math.floor(dayDiff / 7) % interval === 0;
      }
    } else if (type === 'MONTHLY') {
      const monthDiff = (year - startYear) * 12 + (month - startMonth);
      matches = day === startDay && monthDiff % interval === 0;
    } else if (type === 'YEARLY') {
      matches = day === startDay && month === startMonth && (year - startYear) % interval === 0;
    }

    if (!matches) return;

    // Mantém a hora local original do evento, apenas trocando a data
    const start = new Date(event.startAt);
    start.setFullYear(year, month - 1, day);
    const end = new Date(start.getTime() + durationMs);

    // Filtro final: precisa cair no intervalo pedido
    if (start <= rangeEnd && end >= rangeStart) {
      occurrences.push({ start, end });
    }
  });

  return occurrences;
}

export { MAX_OCCURRENCES, DAY_MS };
