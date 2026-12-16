import { useAuth } from "../hooks/useAuth.js";

export default function Dashboard() {
  const { user } = useAuth();
  return <h1 className="text-3xl">Olá, {user.name}!</h1>;
}