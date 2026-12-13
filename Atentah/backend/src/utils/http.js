/** Resposta padronizada de sucesso: { success, message, data }. */
export function ok(res, data, message = 'Operação realizada com sucesso.', status = 200) {
  return res.status(status).json({ success: true, message, data });
}

/** Resposta 204 (exclusões). */
export function noContent(res) {
  return res.status(204).send();
}
