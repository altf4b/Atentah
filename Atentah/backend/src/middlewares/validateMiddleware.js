import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

/**
 * Valida req.body com um schema Zod.
 * Em caso de erro devolve 422 com a lista de campos inválidos.
 */
export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));
      return next(new AppError(422, 'Dados inválidos.', errors));
    }

    // Substitui o body pelos dados validados/saneados (evita mass assignment)
    req.body = result.data;
    return next();
  };
}
