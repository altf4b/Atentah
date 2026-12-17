import { z } from "zod";

const date = z.iso.date().nullable().default(null);
const ids = z.array(z.number().int().positive()).max(50).default([]);

export const objectiveSchema = z
  .object({
    title: z.string().trim().min(1, "Informe o título.").max(150),
    description: z.string().trim().max(2000).default(""),
    horizon: z.enum(["SHORT_TERM", "MEDIUM_TERM", "LONG_TERM"]),
    progressType: z.enum(["NUMERIC", "MILESTONES"]),
    targetValue: z.number().positive().nullable().default(null),
    deadline: date,
    projectIds: ids,
    taskIds: ids,
  })
  .refine((o) => o.progressType !== "NUMERIC" || o.targetValue, {
    message: "Informe a meta numérica.",
    path: ["targetValue"],
  });

export const updateSchema = z.object({
  value: z.number().min(0),
  note: z.string().trim().max(500).default(""),
});

export const milestoneSchema = z.object({
  title: z.string().trim().min(1, "Informe o marco.").max(150),
  deadline: date,
  completed: z.boolean().default(false),
});