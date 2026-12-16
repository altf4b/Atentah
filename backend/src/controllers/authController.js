import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import * as authService from "../services/authService.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "lax",
};

function startSession(res, userId) {
  const token = jwt.sign({}, env.jwtSecret, { subject: String(userId), expiresIn: "1d" });
  res.cookie("token", token, { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 });
}

export async function register(req, res) {
  const user = await authService.register(req.body);
  startSession(res, user.id);
  res.status(201).json({ success: true, data: user });
}

export async function login(req, res) {
  const user = await authService.login(req.body);
  startSession(res, user.id);
  res.json({ success: true, data: user });
}

export function logout(req, res) {
  res.clearCookie("token", cookieOptions);
  res.status(204).end();
}

export async function me(req, res) {
  const user = await authService.getById(req.userId);
  res.json({ success: true, data: user });
}