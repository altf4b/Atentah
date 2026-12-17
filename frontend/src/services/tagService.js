import { apiFetch } from "./api.js";

const send = (url, method, body) =>
  apiFetch(url, { method, body: body && JSON.stringify(body) });

export const listTags = () => apiFetch("/tags");
export const createTag = (data) => send("/tags", "POST", data);
export const updateTag = (id, data) => send(`/tags/${id}`, "PUT", data);
export const deleteTag = (id) => send(`/tags/${id}`, "DELETE");