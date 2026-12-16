import { useState } from "react";
import { Link } from "react-router";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import Input from "../components/common/Input.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await login(Object.fromEntries(new FormData(event.currentTarget)));
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <h1 className="mb-4 text-3xl">Entrar</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="E-mail" name="email" type="email" autoComplete="email" required />
        <Input label="Senha" name="password" type="password" autoComplete="current-password" required />
        {error && <p role="alert" className="text-sm text-coral-dark">{error}</p>}
        <Button type="submit" className="w-full" disabled={sending}>
          {sending ? "Entrando..." : "Entrar"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-muted">
        Não tem conta? <Link to="/cadastro" className="text-ink underline">Criar conta</Link>
      </p>
    </Card>
  );
}