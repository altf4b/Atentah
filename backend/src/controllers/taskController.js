import * as service from "../services/taskService.js";

export async function list(req, res) {
  const { projectId } = req.query;
  // sem filtro = todas; "none" = sem projeto
  const filter = projectId === "none" ? null : Number(projectId) || undefined;
  res.json({ success: true, data: await service.list(req.userId, filter) });
}

export async function getById(req, res) {
  res.json({ success: true, data: await service.getById(req.userId, Number(req.params.id)) });
}

export async function create(req, res) {
  res.status(201).json({ success: true, data: await service.create(req.userId, req.body) });
}

export async function update(req, res) {
  res.json({ success: true, data: await service.update(req.userId, Number(req.params.id), req.body) });
}

export async function updateStatus(req, res) {
  res.json({ success: true, data: await service.updateStatus(req.userId, Number(req.params.id), req.body) });
}

export async function remove(req, res) {
  await service.remove(req.userId, Number(req.params.id));
  res.status(204).end();
}