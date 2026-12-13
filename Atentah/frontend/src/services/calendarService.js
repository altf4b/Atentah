import { apiFetch } from './api.js';

export const calendarService = {
  /** Busca apenas o intervalo visível (nunca o banco inteiro). */
  range: ({ start, end, projectId, tagIds }) =>
    apiFetch('/calendar', { query: { start, end, projectId, tagIds } }),
};

export const holidayService = {
  list: (params = {}) => apiFetch('/holidays', { query: params }).then((data) => data.holidays),
  sync: (year) => apiFetch('/holidays/sync', { method: 'POST', body: { year } }),
};
