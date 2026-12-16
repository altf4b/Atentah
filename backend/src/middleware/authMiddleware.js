import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

export function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies.token, env.jwtSecret, { algorithms: ["HS256"] });
    req.userId = Number(payload.sub);
  } catch {
    throw new HttpError(401, "Faça login para continuar.");
  }
  next();
}