import { ok, noContent } from '../utils/http.js';
import { parseIdParam } from '../utils/access.js';
import {
  createChecklistItem,
  createTask,
  deleteChecklistItem,
  deleteTask,
  getTask,
  listTasks,
  toggleChecklistItem,
  updateChecklistItem,
  updateTask,
  updateTaskOrder,
  updateTaskStatus,
} from '../services/taskService.js';

export async function index(req, res) {
  const tasks = await listTasks(req.userId, req.query);
  return ok(res, { tasks }, 'Tarefas carregadas.', 200);
}

export async function show(req, res) {
  const task = await getTask(req.userId, parseIdParam(req.params.id, 'tarefa'));
  return ok(res, { task }, 'Tarefa carregada.', 200);
}

export async function store(req, res) {
  const task = await createTask(req.userId, req.body);
  return ok(res, { task }, 'Tarefa criada com sucesso.', 201);
}

export async function update(req, res) {
  const task = await updateTask(req.userId, parseIdParam(req.params.id, 'tarefa'), req.body);
  return ok(res, { task }, 'Tarefa atualizada com sucesso.', 200);
}

export async function updateStatus(req, res) {
  const task = await updateTaskStatus(
    req.userId,
    parseIdParam(req.params.id, 'tarefa'),
    req.body.status
  );
  return ok(res, { task }, 'Status atualizado.', 200);
}

export async function updateOrder(req, res) {
  const task = await updateTaskOrder(req.userId, parseIdParam(req.params.id, 'tarefa'), req.body);
  return ok(res, { task }, 'Ordem atualizada.', 200);
}

export async function destroy(req, res) {
  await deleteTask(req.userId, parseIdParam(req.params.id, 'tarefa'));
  return noContent(res);
}

// ------------------------------ Checklist ----------------------------------

export async function addChecklistItem(req, res) {
  const { item, task } = await createChecklistItem(
    req.userId,
    parseIdParam(req.params.id, 'tarefa'),
    req.body
  );
  return ok(res, { item, task }, 'Item adicionado ao checklist.', 201);
}

export async function editChecklistItem(req, res) {
  const task = await updateChecklistItem(
    req.userId,
    parseIdParam(req.params.id, 'tarefa'),
    parseIdParam(req.params.itemId, 'item'),
    req.body
  );
  return ok(res, { task }, 'Item atualizado.', 200);
}

export async function toggleChecklistItemHandler(req, res) {
  const task = await toggleChecklistItem(
    req.userId,
    parseIdParam(req.params.id, 'tarefa'),
    parseIdParam(req.params.itemId, 'item')
  );
  return ok(res, { task }, 'Item atualizado.', 200);
}

export async function removeChecklistItem(req, res) {
  const task = await deleteChecklistItem(
    req.userId,
    parseIdParam(req.params.id, 'tarefa'),
    parseIdParam(req.params.itemId, 'item')
  );
  return ok(res, { task }, 'Item removido.', 200);
}
