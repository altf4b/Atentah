import { z } from "zod";

const colors = ["pink", "coral", "amber", "yellow", "leaf", "mint", "sky", "lavender", "olive", "gray"];
const icons = ["folder", "book", "briefcase", "code", "heart", "star"];

export const projectSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do projeto.").max(100),
  description: z.string().trim().max(1000).default(""),
  color: z.enum(colors).default("sky"),
  icon: z.enum(icons).default("folder"),
});

export const archiveSchema = z.object({ isArchived: z.boolean() });