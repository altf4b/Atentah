import { apiFetch } from "./api.js";

const post = (url, body) => apiFetch(url, { method: "POST", body: JSON.stringify(body) });

export const register = (data) => post("/auth/register", data);
export const login = (data) => post("/auth/login", data);
export const logout = () => apiFetch("/auth/logout", { method: "POST" });
export const getMe = () => apiFetch("/auth/me");