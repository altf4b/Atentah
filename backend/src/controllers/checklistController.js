import * as service from "../services/checklistService.js";

export async function create(req, res) {
  const data = await service.create(req.userId, Number(req.params.id), req.body);
  res.status(201).json({ success: true, data });
}

export async function update(req, res) {
  res.json({ success: true, data: await service.update(req.userId, Number(req.params.id), req.body) });
}

export async function toggle(req, res) {
  res.json({ success: true, data: await service.toggle(req.userId, Number(req.params.id)) });
}

export async function remove(req, res) {
  await service.remove(req.userId, Number(req.params.id));
  res.status(204).end();
}