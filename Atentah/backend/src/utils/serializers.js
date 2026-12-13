/**
 * Serializadores: convertem modelos do Prisma em DTOs públicos.
 * Regra de segurança: passwordHash nunca sai da API.
 */
export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}
