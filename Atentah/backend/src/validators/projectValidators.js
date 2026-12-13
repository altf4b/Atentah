import { z } from 'zod';
import { COLOR_KEYS } from '../utils/palette.js';

const colorSchema = z.enum(COLOR_KEYS, { error: 'Cor inválida.' });

export const createProjectSchema = z.object({
  name: z
    .string({ error: 'O nome do projeto é obrigatório.' })
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(100, 'O nome deve ter no máximo 100 caracteres.'),
  description: z.string().trim().max(2000, 'A descrição é muito longa.').optional().nullable(),
  color: colorSchema.default('sky'),
  icon: z.string().trim().max(40).optional().nullable(),
});

export const updateProjectSchema = createProjectSchema;
