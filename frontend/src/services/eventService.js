import { apiFetch } from "./api.js";

const send = (url, method, body) =>
  apiFetch(url, { method, body: body && JSON.stringify(body) });

export const getCalendar = (start, end) => apiFetch(`/calendar?start=${start}&end=${end}`);
export const getEvent = (id) => apiFetch(`/events/${id}`);
export const createEvent = (data) => send("/events", "POST", data);
export const updateEvent = (id, data) => send(`/events/${id}`, "PUT", data);
export const deleteEvent = (id) => send(`/events/${id}`, "DELETE");