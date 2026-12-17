import { apiFetch } from "./api.js";

const send = (url, method, body) =>
  apiFetch(url, { method, body: body && JSON.stringify(body) });

export const addItem = (taskId, title) => send(`/tasks/${taskId}/checklist`, "POST", { title });
export const renameItem = (id, title) => send(`/checklist/${id}`, "PUT", { title });
export const toggleItem = (id) => send(`/checklist/${id}/toggle`, "PATCH");
export const removeItem = (id) => send(`/checklist/${id}`, "DELETE");