import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/palette.js';

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use o formato AAAA-MM-DD.')
  .optional()
  .nullable();

const tagIds = z.array(z.coerce.number().int().positive()).max(20).optional();

export const createTaskSchema = z.object({
  title: z
    .string({ error: 'O título da tarefa é obrigatório.' })
    .trim()
    .min(2, 'O título deve ter pelo menos 2 caracteres.')
    .max(200, 'O título deve ter no máximo 200 caracteres.'),
  description: z.string().trim().max(5000, 'A descrição é muito longa.').optional().nullable(),
  projectId: z.coerce.number().int().positive().optional().nullable(),
  status: z.enum(TASK_STATUSES, { error: 'Status inválido.' }).default('TODO'),
  priority: z.enum(TASK_PRIORITIES, { error: 'Prioridade inválida.' }).default('NONE'),
  startDate: dateOnly,
  dueDate: dateOnly,
  tagIds,
});

export const updateTaskSchema = createTaskSchema;

export const updateStatusSchema = z.object({
  status: z.enum(TASK_STATUSES, { error: 'Status inválido.' }),
});

export const updateOrderSchema = z.object({
  orderIndex: z.coerce.number().int().min(0),
  status: z.enum(TASK_STATUSES).optional(),
});

export const checklistItemSchema = z.object({
  title: z
    .string({ error: 'O item do checklist é obrigatório.' })
    .trim()
    .min(1, 'O item não pode ficar vazio.')
    .max(200, 'O item deve ter no máximo 200 caracteres.'),
});
