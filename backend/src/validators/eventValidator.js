import { z } from "zod";

export const eventSchema = z
  .object({
    title: z.string().trim().min(1, "Informe o título.").max(150),
    description: z.string().trim().max(5000).default(""),
    startDate: z.iso.datetime(),
    endDate: z.iso.datetime(),
    allDay: z.boolean().default(false),
    color: z.enum(["pink", "coral", "amber", "yellow", "leaf", "mint", "sky", "lavender", "olive", "gray"]).default("sky"),
    projectId: z.number().int().positive().nullable().default(null),
    tagIds: z.array(z.number().int().positive()).max(20).default([]),
    recurrenceType: z.enum(["NONE", "DAILY", "WEEKLY", "MONTHLY", "YEARLY"]).default("NONE"),
    recurrenceInterval: z.number().int().min(1).max(99).default(1),
    recurrenceUntil: z.iso.date().nullable().default(null),
  })
  .refine((e) => new Date(e.endDate) >= new Date(e.startDate), {
    message: "O fim não pode ser antes do início.",
    path: ["endDate"],
  });