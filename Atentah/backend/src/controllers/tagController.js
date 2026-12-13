import { ok, noContent } from '../utils/http.js';
import { parseIdParam } from '../utils/access.js';
import { createTag, deleteTag, listTags, updateTag } from '../services/tagService.js';

export async function index(req, res) {
  const tags = await listTags(req.userId);
  return ok(res, { tags }, 'Etiquetas carregadas.', 200);
}

export async function store(req, res) {
  const tag = await createTag(req.userId, req.body);
  return ok(res, { tag }, 'Etiqueta criada com sucesso.', 201);
}

export async function update(req, res) {
  const tag = await updateTag(req.userId, parseIdParam(req.params.id, 'etiqueta'), req.body);
  return ok(res, { tag }, 'Etiqueta atualizada com sucesso.', 200);
}

export async function destroy(req, res) {
  await deleteTag(req.userId, parseIdParam(req.params.id, 'etiqueta'));
  return noContent(res);
}
