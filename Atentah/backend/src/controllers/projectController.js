import { ok, noContent } from '../utils/http.js';
import { parseIdParam } from '../utils/access.js';
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  toggleArchive,
  updateProject,
} from '../services/projectService.js';

export async function index(req, res) {
  const projects = await listProjects(req.userId, {
    includeArchived: req.query.includeArchived === 'true',
  });
  return ok(res, { projects }, 'Projetos carregados.', 200);
}

export async function show(req, res) {
  const project = await getProject(req.userId, parseIdParam(req.params.id, 'projeto'));
  return ok(res, { project }, 'Projeto carregado.', 200);
}

export async function store(req, res) {
  const project = await createProject(req.userId, req.body);
  return ok(res, { project }, 'Projeto criado com sucesso.', 201);
}

export async function update(req, res) {
  const project = await updateProject(req.userId, parseIdParam(req.params.id, 'projeto'), req.body);
  return ok(res, { project }, 'Projeto atualizado com sucesso.', 200);
}

export async function archive(req, res) {
  const project = await toggleArchive(req.userId, parseIdParam(req.params.id, 'projeto'));
  const message = project.isArchived ? 'Projeto arquivado.' : 'Projeto restaurado.';
  return ok(res, { project }, message, 200);
}

export async function destroy(req, res) {
  await deleteProject(req.userId, parseIdParam(req.params.id, 'projeto'));
  return noContent(res);
}
