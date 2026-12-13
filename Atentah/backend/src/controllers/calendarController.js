import { ok } from '../utils/http.js';
import { getCalendarRange } from '../services/calendarService.js';

export async function index(req, res) {
  const { start, end, projectId, tagIds } = req.query;
  const payload = await getCalendarRange(req.userId, { start, end, projectId, tagIds });
  return ok(res, payload, 'Calendário carregado.', 200);
}
