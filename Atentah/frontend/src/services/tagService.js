import { apiFetch } from './api.js';

export const tagService = {
  list: () => apiFetch('/tags').then((data) => data.tags),
  create: (payload) => apiFetch('/tags', { method: 'POST', body: payload }).then((data) => data.tag),
  update: (id, payload) =>
    apiFetch(`/tags/${id}`, { method: 'PUT', body: payload }).then((data) => data.tag),
  remove: (id) => apiFetch(`/tags/${id}`, { method: 'DELETE' }),
};
