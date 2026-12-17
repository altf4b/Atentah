import * as service from "../services/calendarService.js";
import { HttpError } from "../utils/httpError.js";

export async function list(req, res) {
  const start = new Date(req.query.start);
  const end = new Date(req.query.end);
  const days = (end - start) / 86400000;

  if (!(days > 0 && days <= 400)) throw new HttpError(422, "Período inválido.");

  res.json({ success: true, data: await service.getEntries(req.userId, start, end) });
}