import { apiFetch } from "./api.js";

const send = (url, method, body) =>
  apiFetch(url, { method, body: body && JSON.stringify(body) });
const base = "/objectives";

export const listObjectives = () => apiFetch(base);
export const listAllTasks = () => apiFetch("/tasks");
export const createObjective = (data) => send(base, "POST", data);
export const updateObjective = (id, data) => send(`${base}/${id}`, "PUT", data);
export const deleteObjective = (id) => send(`${base}/${id}`, "DELETE");
export const addProgress = (id, data) => send(`${base}/${id}/updates`, "POST", data);
export const addMilestone = (id, data) => send(`${base}/${id}/milestones`, "POST", data);
export const updateMilestone = (id, mid, data) => send(`${base}/${id}/milestones/${mid}`, "PUT", data);
export const deleteMilestone = (id, mid) => send(`${base}/${id}/milestones/${mid}`, "DELETE");