import { z } from 'zod';

/**
 * Schemas de validação da autenticação.
 * As mensagens ficam em português porque são exibidas na interface.
 */
export const registerSchema = z
  .object({
    name: z
      .string({ error: 'O nome é obrigatório.' })
      .trim()
      .min(2, 'O nome deve ter pelo menos 2 caracteres.')
      .max(100, 'O nome deve ter no máximo 100 caracteres.'),
    email: z
      .string({ error: 'O e-mail é obrigatório.' })
      .trim()
      .toLowerCase()
      .email('Informe um e-mail válido.')
      .max(150, 'O e-mail deve ter no máximo 150 caracteres.'),
    password: z
      .string({ error: 'A senha é obrigatória.' })
      .min(8, 'A senha deve ter pelo menos 8 caracteres.')
      .max(72, 'A senha deve ter no máximo 72 caracteres.'),
    passwordConfirm: z.string({ error: 'Confirme a senha.' }),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'As senhas não coincidem.',
    path: ['passwordConfirm'],
  });

export const loginSchema = z.object({
  email: z
    .string({ error: 'O e-mail é obrigatório.' })
    .trim()
    .toLowerCase()
    .email('Informe um e-mail válido.'),
  password: z.string({ error: 'A senha é obrigatória.' }).min(1, 'Informe sua senha.'),
});
