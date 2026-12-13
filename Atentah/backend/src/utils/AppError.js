/**
 * Erro de aplicação com status HTTP controlado.
 * Use sempre que a mensagem puder ser mostrada ao usuário.
 */
export class AppError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

/** Atalhos usados com frequência. */
export const badRequest = (message, errors) => new AppError(400, message, errors);
export const unauthorized = (message = 'Não autenticado.') => new AppError(401, message);
export const forbidden = (message = 'Acesso negado.') => new AppError(403, message);
export const notFound = (message = 'Registro não encontrado.') => new AppError(404, message);
export const conflict = (message, errors) => new AppError(409, message, errors);
