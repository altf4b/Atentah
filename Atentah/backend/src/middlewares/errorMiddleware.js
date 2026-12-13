import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

/** Rota não encontrada (404). */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Rota não encontrada: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Tratamento centralizado de erros.
 * Toda resposta segue o mesmo formato e nunca expõe stack trace ao cliente.
 */
export function errorHandler(error, _req, res, _next) {
  // 1. Erros de validação do Zod
  if (error instanceof ZodError) {
    return res.status(422).json({
      success: false,
      message: 'Dados inválidos.',
      errors: error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
  }

  // 2. Erros conhecidos do Prisma
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = Array.isArray(error.meta?.target) ? error.meta.target.join(', ') : 'campo único';
      return res.status(409).json({
        success: false,
        message: 'Já existe um registro com este valor.',
        errors: [{ field: target, message: 'Valor já utilizado.' }],
      });
    }
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Registro não encontrado.' });
    }
  }

  // 3. Erros de aplicação (mensagem segura para o usuário)
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.errors?.length ? { errors: error.errors } : {}),
    });
  }

  // 4. Erro inesperado: loga no servidor, resposta genérica ao cliente
  console.error('[erro não tratado]', error);
  return res.status(500).json({
    success: false,
    message: 'Erro interno no servidor. Tente novamente.',
    ...(env.isProduction ? {} : { debug: String(error?.message ?? error) }),
  });
}
