import { prisma } from "../config/database.js";
import { fetchHolidays } from "./brasilApiService.js";

const yearRange = (year) => ({ gte: new Date(`${year}-01-01`), lte: new Date(`${year}-12-31`) });

export async function sync(year) {
  const saved = await prisma.holiday.count({ where: { date: yearRange(year) } });
  if (saved > 0) return saved;

  const holidays = await fetchHolidays(year);
  await prisma.holiday.createMany({
    data: holidays.map((h) => ({
      externalId: `${h.date}-${h.name}`,
      date: new Date(h.date),
      name: h.name,
      type: h.type,
    })),
    skipDuplicates: true,
  });
  return holidays.length;
}

export const list = (year) =>
  prisma.holiday.findMany({
    where: year ? { date: yearRange(year) } : {},
    orderBy: { date: "asc" },
  });
  