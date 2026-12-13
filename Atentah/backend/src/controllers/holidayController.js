import { ok } from '../utils/http.js';
import { AppError } from '../utils/AppError.js';
import { listHolidays, syncYear } from '../services/holidayService.js';

function parseYear(value) {
  const year = Number(value);
  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    throw new AppError(400, 'Ano inválido. Informe um ano entre 1900 e 2100.');
  }
  return year;
}

export async function index(req, res) {
  const year = req.query.year ? parseYear(req.query.year) : undefined;
  const holidays = await listHolidays({ year, start: req.query.start, end: req.query.end });
  return ok(res, { holidays }, 'Feriados carregados.', 200);
}

export async function sync(req, res) {
  const year = parseYear(req.body?.year ?? new Date().getFullYear());
  const result = await syncYear(year);
  const message = result.imported > 0 ? 'Feriados importados com sucesso.' : 'Feriados já estavam atualizados.';
  return ok(res, result, message, 200);
}
