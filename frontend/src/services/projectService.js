import { apiFetch } from "./api.js";

const send = (url, method, body) =>
  apiFetch(url, { method, body: body && JSON.stringify(body) });

export const listProjects = (archived) => apiFetch(`/projects?archived=${archived}`);
export const createProject = (data) => send("/projects", "POST", data);
export const updateProject = (id, data) => send(`/projects/${id}`, "PUT", data);
export const archiveProject = (id, isArchived) => send(`/projects/${id}/archive`, "PATCH", { isArchived });
export const deleteProject = (id) => send(`/projects/${id}`, "DELETE");
export const getProject = (id) => apiFetch(`/projects/${id}`);