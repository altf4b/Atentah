import { apiFetch } from "./api.js";

const send = (url, method, body) =>
  apiFetch(url, { method, body: body && JSON.stringify(body) });

export const listRoutines = () => apiFetch("/routines");
export const createRoutine = (data) => send("/routines", "POST", data);
export const updateRoutine = (id, data) => send(`/routines/${id}`, "PUT", data);
export const deleteRoutine = (id) => send(`/routines/${id}`, "DELETE");
export const completeItem = (id, date, completed) =>
  send(`/routines/items/${id}/complete`, "POST", { date, completed });