import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("E-mail inválido.").max(150));

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Informe seu nome.").max(100),
    email,
    password: z.string().min(8, "Mínimo de 8 caracteres.").max(72, "Senha muito longa."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Informe a senha.").max(72),
});