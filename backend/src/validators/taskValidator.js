import { z } from "zod";

const status = z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "DONE"]);
const date = z.iso.date().nullable().default(null);

export const taskSchema = z
  .object({
    title: z.string().trim().min(1, "Informe o título.").max(150),
    description: z.string().trim().max(5000).default(""),
    status: status.default("TODO"),
    priority: z.enum(["NONE", "LOW", "MEDIUM", "HIGH"]).default("NONE"),
    projectId: z.number().int().positive().nullable().default(null),
    startDate: date,
    dueDate: date,
    tagIds: z.array(z.number().int().positive()).max(20).default([]),
  })
  .refine((t) => !t.startDate || !t.dueDate || t.dueDate >= t.startDate, {
    message: "O prazo não pode ser antes do início.",
    path: ["dueDate"],
  });

export const statusSchema = z.object({ status });