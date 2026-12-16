export function notFound(req, res) {
  res.status(404).json({ success: false, message: "Rota não encontrada." });
}

export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  if (status >= 500) console.error(err);

  const fallback = status < 500 ? "Requisição inválida." : "Erro interno do servidor.";

  res.status(status).json({
    success: false,
    message: err.expose ? err.message : fallback,
  });
}