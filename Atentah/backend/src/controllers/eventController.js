import { ok, noContent } from '../utils/http.js';
import { parseIdParam } from '../utils/access.js';
import {
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  updateEvent,
} from '../services/eventService.js';

export async function index(req, res) {
  const events = await listEvents(req.userId, req.query);
  return ok(res, { events }, 'Eventos carregados.', 200);
}

export async function show(req, res) {
  const event = await getEvent(req.userId, parseIdParam(req.params.id, 'evento'));
  return ok(res, { event }, 'Evento carregado.', 200);
}

export async function store(req, res) {
  const event = await createEvent(req.userId, req.body);
  return ok(res, { event }, 'Evento criado com sucesso.', 201);
}

export async function update(req, res) {
  const event = await updateEvent(req.userId, parseIdParam(req.params.id, 'evento'), req.body);
  return ok(res, { event }, 'Evento atualizado com sucesso.', 200);
}

export async function destroy(req, res) {
  await deleteEvent(req.userId, parseIdParam(req.params.id, 'evento'));
  return noContent(res);
}
