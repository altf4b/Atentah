import { apiFetch } from './api.js';

export const taskService = {
  list: (params = {}) => apiFetch('/tasks', { query: params }).then((data) => data.tasks),
  get: (id) => apiFetch(`/tasks/${id}`).then((data) => data.task),
  create: (payload) => apiFetch('/tasks', { method: 'POST', body: payload }).then((data) => data.task),
  update: (id, payload) =>
    apiFetch(`/tasks/${id}`, { method: 'PUT', body: payload }).then((data) => data.task),
  updateStatus: (id, status) =>
    apiFetch(`/tasks/${id}/status`, { method: 'PATCH', body: { status } }).then((data) => data.task),
  updateOrder: (id, payload) =>
    apiFetch(`/tasks/${id}/order`, { method: 'PATCH', body: payload }).then((data) => data.task),
  remove: (id) => apiFetch(`/tasks/${id}`, { method: 'DELETE' }),

  // Checklist: todas as ações devolvem a tarefa atualizada
  addChecklistItem: (taskId, title) =>
    apiFetch(`/tasks/${taskId}/checklist`, { method: 'POST', body: { title } }).then((data) => data.task),
  updateChecklistItem: (taskId, itemId, title) =>
    apiFetch(`/tasks/${taskId}/checklist/${itemId}`, { method: 'PUT', body: { title } }).then(
      (data) => data.task
    ),
  toggleChecklistItem: (taskId, itemId) =>
    apiFetch(`/tasks/${taskId}/checklist/${itemId}/toggle`, { method: 'PATCH' }).then(
      (data) => data.task
    ),
  removeChecklistItem: (taskId, itemId) =>
    apiFetch(`/tasks/${taskId}/checklist/${itemId}`, { method: 'DELETE' }).then((data) => data.task),
};
