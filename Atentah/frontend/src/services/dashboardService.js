import { apiFetch } from './api.js';

export const dashboardService = {
  summary: () => apiFetch('/dashboard/summary'),
  activity: (days = 365) => apiFetch('/dashboard/activity', { query: { days } }),
  day: (date) => apiFetch('/dashboard/day', { query: { date } }),
};
