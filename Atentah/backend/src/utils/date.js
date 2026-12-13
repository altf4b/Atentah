/**
 * Helpers de data do Atentah.
 *
 * Duas famílias de valores convivem no sistema:
 *  - DATA PURA (DATE no MySQL): "2026-12-25". Nunca vira timestamp.
 *    É usada em dueDate, startDate, deadline, feriados.
 *  - INSTANTE (DATETIME em UTC): usado em eventos e timestamps.
 *    A API expõe instantes como string LOCAL sem fuso ("2026-12-25T14:00:00"),
 *    porque o backend roda com TZ=America/Sao_Paulo.
 *
 * Toda a conversão fica concentrada aqui (e é testada) para evitar o clássico
 * "evento aparece um dia antes".
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** Date (vindo de @db.Date) -> "YYYY-MM-DD" usando a parte UTC. */
export function formatDateOnly(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString().slice(0, 10);
}

/** "YYYY-MM-DD" -> Date em UTC (é o formato que o Prisma espera em @db.Date). */
export function parseDateOnly(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  return new Date(`${String(value).slice(0, 10)}T00:00:00.000Z`);
}

/** Date (instante) -> "YYYY-MM-DDTHH:mm:ss" no fuso local do servidor. */
export function toLocalDateTimeString(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}

/** "YYYY-MM-DDTHH:mm" (sem fuso) -> Date, interpretado no fuso local do servidor. */
export function fromLocalDateTimeString(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  return new Date(String(value).length <= 16 ? `${value}:00` : value);
}

/** Início do dia local de uma data. */
export function startOfDay(value) {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Fim do dia local de uma data. */
export function endOfDay(value) {
  const d = new Date(value);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function addDays(value, amount) {
  return new Date(new Date(value).getTime() + amount * DAY_MS);
}

/** Data de hoje como "YYYY-MM-DD" (fuso local do servidor). */
export function todayDateOnly() {
  return toLocalDateTimeString(new Date()).slice(0, 10);
}

/**
 * Percorre de startStr até endStr (ambos "YYYY-MM-DD", inclusivos),
 * chamando o callback com cada data. Usa UTC para não sofrer com DST.
 */
export function eachDateOnly(startStr, endStr, callback) {
  let cursor = parseDateOnly(startStr);
  const end = parseDateOnly(endStr);
  let guard = 0;

  while (cursor <= end && guard < 3700) {
    callback(cursor);
    cursor = new Date(cursor.getTime() + DAY_MS);
    guard += 1;
  }
}

/** Diferença em dias inteiros entre duas datas puras. */
export function diffInDays(a, b) {
  return Math.round((parseDateOnly(b).getTime() - parseDateOnly(a).getTime()) / DAY_MS);
}

/** Dia da semana ISO: 1 = segunda ... 7 = domingo. */
export function isoWeekday(dateOnly) {
  const day = parseDateOnly(dateOnly).getUTCDay(); // 0 = domingo
  return day === 0 ? 7 : day;
}

export { DAY_MS };
