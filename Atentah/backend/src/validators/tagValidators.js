import { z } from 'zod';
import { COLOR_KEYS } from '../utils/palette.js';

export const createTagSchema = z.object({
  name: z
    .string({ error: 'O nome da etiqueta é obrigatório.' })
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(50, 'O nome deve ter no máximo 50 caracteres.'),
  color: z.enum(COLOR_KEYS, { error: 'Cor inválida.' }).default('gray'),
});

export const updateTagSchema = createTagSchema;
