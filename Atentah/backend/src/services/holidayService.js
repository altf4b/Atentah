import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { fetchHolidaysByYear } from './brasilApi.js';
import { formatDateOnly, parseDateOnly } from '../utils/date.js';

/**
 * Cache de feriados.
 * - Fica em tabela própria (global), separada dos eventos do usuário.
 * - A importação é idempotente: o externalId é único no banco.
 * - Há um "cooldown" em memória para não martelar a BrasilAPI em caso de falha.
 */
const lastAttempt = new Map();
const COOLDOWN_MS = 10 * 60 * 1000;

function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function countByYear(year) {
  return prisma.holiday.count({ where: { year } });
}

/**
 * Garante que os feriados do ano estejam no banco.
 * Retorna { imported, total }. Em falha da API, repassa o erro para quem chamou
 * decidir (o calendário continua funcionando sem feriados).
 */
export async function ensureYear(year) {
  const existing = await countByYear(year);
  if (existing > 0) return { imported: 0, total: existing };

  const previous = lastAttempt.get(year) ?? 0;
  if (Date.now() - previous < COOLDOWN_MS) {
    throw new AppError(503, 'A importação de feriados falhou há pouco. Tente novamente em alguns minutos.');
  }

  try {
    const holidays = await fetchHolidaysByYear(year);

    await prisma.$transaction(
      holidays.map((holiday) =>
        prisma.holiday.upsert({
          where: { externalId: `${holiday.date}-${slugify(holiday.name)}` },
          update: { name: holiday.name, date: parseDateOnly(holiday.date), year, type: holiday.type },
          create: {
            externalId: `${holiday.date}-${slugify(holiday.name)}`,
            name: holiday.name,
            date: parseDateOnly(holiday.date),
            year,
            type: holiday.type,
          },
        })
      )
    );

    lastAttempt.delete(year);
    return { imported: holidays.length, total: holidays.length };
  } catch (error) {
    lastAttempt.set(year, Date.now());
    throw error;
  }
}

export async function listHolidays({ year, start, end } = {}) {
  const where = {};
  if (year) where.year = Number(year);
  if (start && end) {
    where.date = { gte: parseDateOnly(start), lte: parseDateOnly(end) };
  }

  const holidays = await prisma.holiday.findMany({ where, orderBy: { date: 'asc' } });

  return holidays.map((holiday) => ({
    id: holiday.id,
    name: holiday.name,
    date: formatDateOnly(holiday.date),
    year: holiday.year,
    type: holiday.type,
  }));
}

export async function syncYear(year) {
  const result = await ensureYear(year);
  const holidays = await listHolidays({ year });
  return { ...result, holidays };
}

export { slugify };
