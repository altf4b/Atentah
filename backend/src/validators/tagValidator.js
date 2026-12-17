import { z } from "zod";

export const tagSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da tag.").max(40),
  color: z.enum(["pink", "coral", "amber", "yellow", "leaf", "mint", "sky", "lavender", "olive", "gray"]),
});