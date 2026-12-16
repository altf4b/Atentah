export function notFound(req, res) {
  res.status(404).json({ success: false, message: "Rota não encontrada." });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;

  res.status(status).json({
    success: false,
    message: status < 500 ? "Requisição inválida." : "Erro interno do servidor.",
  });
}