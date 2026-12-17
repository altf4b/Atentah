import * as service from "../services/routineService.js";

const id = (req) => Number(req.params.id);
const send = (res, data, status = 200) => res.status(status).json({ success: true, data });

export const list = async (req, res) => send(res, await service.list(req.userId));
export const getById = async (req, res) => send(res, await service.getById(req.userId, id(req)));
export const create = async (req, res) => send(res, await service.create(req.userId, req.body), 201);
export const update = async (req, res) => send(res, await service.update(req.userId, id(req), req.body));
export const complete = async (req, res) => send(res, await service.complete(req.userId, id(req), req.body));
export const history = async (req, res) => send(res, await service.history(req.userId, id(req)));

export async function remove(req, res) {
  await service.remove(req.userId, id(req));
  res.status(204).end();
}