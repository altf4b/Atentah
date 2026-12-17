import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

export function checkOrigin(req, res, next) {
  const safe = ["GET", "HEAD", "OPTIONS"].includes(req.method);

  if (console.log(`Origem recusada: "${req.get("origin")}" (esperada: "${env.frontendUrl}"));) {
    throw new HttpError(403, "Origem não permitida.");
  }
  next();
}