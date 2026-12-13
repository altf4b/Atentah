import { z } from 'zod';
import { COLOR_KEYS, RECURRENCE_TYPES } from '../utils/palette.js';

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use o formato AAAA-MM-DD.');

// "2026-12-10T14:00" ou "2026-12-10T14:00:00" (hora local, sem fuso)
const localDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, 'Data/hora inválida.');

export const createEventSchema = z
  .object({
    title: z
      .string({ error: 'O título do evento é obrigatório.' })
      .trim()
      .min(2, 'O título deve ter pelo menos 2 caracteres.')
      .max(200, 'O título deve ter no máximo 200 caracteres.'),
    description: z.string().trim().max(5000).optional().nullable(),
    projectId: z.coerce.number().int().positive().optional().nullable(),
    startAt: localDateTime,
    endAt: localDateTime,
    allDay: z.boolean().default(false),
    color: z.enum(COLOR_KEYS, { error: 'Cor inválida.' }).default('sky'),
    recurrenceType: z.enum(RECURRENCE_TYPES, { error: 'Recorrência inválida.' }).default('NONE'),
    recurrenceInterval: z.coerce.number().int().min(1).max(12).default(1),
    recurrenceDays: z
      .array(z.coerce.number().int().min(1).max(7))
      .max(7)
      .optional()
      .nullable(),
    recurrenceUntil: dateOnly.optional().nullable(),
    tagIds: z.array(z.coerce.number().int().positive()).max(20).optional(),
  })
  .refine((data) => new Date(data.endAt) >= new Date(data.startAt), {
    message: 'O término deve ser posterior ao início.',
    path: ['endAt'],
  })
  .refine((data) => data.recurrenceType !== 'WEEKLY' || !data.recurrenceDays || data.recurrenceDays.length > 0, {
    message: 'Escolha ao menos um dia da semana.',
    path: ['recurrenceDays'],
  });

export const updateEventSchema = createEventSchema;
