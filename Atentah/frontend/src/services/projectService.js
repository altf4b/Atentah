import { apiFetch } from './api.js';

export const projectService = {
  list: (params = {}) => apiFetch('/projects', { query: params }).then((data) => data.projects),
  get: (id) => apiFetch(`/projects/${id}`).then((data) => data.project),
  create: (payload) => apiFetch('/projects', { method: 'POST', body: payload }).then((data) => data.project),
  update: (id, payload) =>
    apiFetch(`/projects/${id}`, { method: 'PUT', body: payload }).then((data) => data.project),
  toggleArchive: (id) =>
    apiFetch(`/projects/${id}/archive`, { method: 'PATCH' }).then((data) => data.project),
  remove: (id) => apiFetch(`/projects/${id}`, { method: 'DELETE' }),
};
