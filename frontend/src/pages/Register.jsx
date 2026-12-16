import { useState } from "react";
import { Link } from "react-router";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import Input from "../components/common/Input.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function Register() {
  const { register } = useAuth();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await register(Object.fromEntries(new FormData(event.currentTarget)));
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <h1 className="mb-4 text-3xl">Criar conta</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Nome" name="name" autoComplete="name" required />
        <Input label="E-mail" name="email" type="email" autoComplete="email" required />
        <Input label="Senha" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <Input label="Confirmar senha" name="confirmPassword" type="password" autoComplete="new-password" required />
        {error && <p role="alert" className="text-sm text-coral-dark">{error}</p>}
        <Button type="submit" className="w-full" disabled={sending}>
          {sending ? "Criando..." : "Criar conta"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-muted">
        Já tem conta? <Link to="/login" className="text-ink underline">Entrar</Link>
      </p>
    </Card>
  );
}