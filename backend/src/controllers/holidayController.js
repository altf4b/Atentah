import * as service from "../services/holidayService.js";

export async function list(req, res) {
  const year = Number(req.query.year);
  const valid = Number.isInteger(year) && year >= 1900 && year <= 2199;
  res.json({ success: true, data: await service.list(valid ? year : undefined) });
}

export async function sync(req, res) {
  const total = await service.sync(req.body.year);
  res.json({ success: true, data: { total } });
}