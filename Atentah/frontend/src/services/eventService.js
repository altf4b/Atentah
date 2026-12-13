import { apiFetch } from './api.js';

export const eventService = {
  list: (params = {}) => apiFetch('/events', { query: params }).then((data) => data.events),
  get: (id) => apiFetch(`/events/${id}`).then((data) => data.event),
  create: (payload) => apiFetch('/events', { method: 'POST', body: payload }).then((data) => data.event),
  update: (id, payload) =>
    apiFetch(`/events/${id}`, { method: 'PUT', body: payload }).then((data) => data.event),
  remove: (id) => apiFetch(`/events/${id}`, { method: 'DELETE' }),
};
