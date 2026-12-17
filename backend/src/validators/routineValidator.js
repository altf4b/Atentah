import { z } from "zod";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido.").nullable().default(null);

const item = z
  .object({
    id: z.number().int().positive().optional(),
    title: z.string().trim().min(1, "Informe o nome da atividade.").max(150),
    startTime: time,
    endTime: time,
    days: z.array(z.number().int().min(0).max(6)).min(1, "Escolha ao menos um dia.")
      .transform((days) => [...new Set(days)]),
  })
  .refine((i) => !i.startTime || !i.endTime || i.endTime >= i.startTime, {
    message: "O fim não pode ser antes do início.",
  });

export const routineSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da rotina.").max(100),
  description: z.string().trim().max(1000).default(""),
  color: z.enum(["pink", "coral", "amber", "yellow", "leaf", "mint", "sky", "lavender", "olive", "gray"]).default("sky"),
  isActive: z.boolean().default(true),
  items: z.array(item).max(50).default([]),
});

export const completeSchema = z.object({ date: z.iso.date(), completed: z.boolean() });