import * as service from "../services/projectService.js";

export async function list(req, res) {
  const data = await service.list(req.userId, req.query.archived === "true");
  res.json({ success: true, data });
}

export async function getById(req, res) {
  const data = await service.getById(req.userId, Number(req.params.id));
  res.json({ success: true, data });
}

export async function create(req, res) {
  const data = await service.create(req.userId, req.body);
  res.status(201).json({ success: true, data });
}

export async function update(req, res) {
  const data = await service.update(req.userId, Number(req.params.id), req.body);
  res.json({ success: true, data });
}

export async function remove(req, res) {
  await service.remove(req.userId, Number(req.params.id));
  res.status(204).end();
}