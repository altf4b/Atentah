import { ok } from '../utils/http.js';
import { getActivity, getDay, getSummary } from '../services/dashboardService.js';

export async function summary(req, res) {
  const data = await getSummary(req.userId);
  return ok(res, data, 'Resumo carregado.', 200);
}

export async function activity(req, res) {
  const data = await getActivity(req.userId, req.query.days);
  return ok(res, data, 'Atividade carregada.', 200);
}

export async function day(req, res) {
  const data = await getDay(req.userId, req.query.date);
  return ok(res, data, 'Resumo do dia carregado.', 200);
}
