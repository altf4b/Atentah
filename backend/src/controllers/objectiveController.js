import * as service from "../services/objectiveService.js";

const id = (req) => Number(req.params.id);
const milestoneId = (req) => Number(req.params.milestoneId);
const send = (res, data, status = 200) => res.status(status).json({ success: true, data });

export const list = async (req, res) => send(res, await service.list(req.userId));
export const getById = async (req, res) => send(res, await service.getById(req.userId, id(req)));
export const create = async (req, res) => send(res, await service.create(req.userId, req.body), 201);
export const update = async (req, res) => send(res, await service.update(req.userId, id(req), req.body));
export const addUpdate = async (req, res) => send(res, await service.addUpdate(req.userId, id(req), req.body), 201);
export const addMilestone = async (req, res) =>
  send(res, await service.addMilestone(req.userId, id(req), req.body), 201);
export const updateMilestone = async (req, res) =>
  send(res, await service.updateMilestone(req.userId, id(req), milestoneId(req), req.body));

export async function remove(req, res) {
  await service.remove(req.userId, id(req));
  res.status(204).end();
}

export async function removeMilestone(req, res) {
  await service.removeMilestone(req.userId, id(req), milestoneId(req));
  res.status(204).end();
}