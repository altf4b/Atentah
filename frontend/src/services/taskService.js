import { apiFetch } from "./api.js";

const send = (url, method, body) =>
  apiFetch(url, { method, body: body && JSON.stringify(body) });

export const listTasks = (projectId) => apiFetch(`/tasks?projectId=${projectId}`);
export const createTask = (data) => send("/tasks", "POST", data);
export const updateTask = (id, data) => send(`/tasks/${id}`, "PUT", data);
export const moveTask = (id, status) => send(`/tasks/${id}/status`, "PATCH", { status });
export const deleteTask = (id) => send(`/tasks/${id}`, "DELETE");
export const listAllTasks = () => apiFetch("/tasks");