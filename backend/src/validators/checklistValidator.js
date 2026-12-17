import { z } from "zod";

export const checklistSchema = z.object({
  title: z.string().trim().min(1, "Escreva o item.").max(200),
});