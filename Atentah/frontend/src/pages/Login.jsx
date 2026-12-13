import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import AuthLayout from '../layouts/AuthLayout.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { ApiError } from '../services/api.js';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from ?? '/inicio';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await login(form);
      toast.success(`Bem-vindo de volta, ${user.name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (apiError) {
      const message =
        apiError instanceof ApiError ? apiError.message : 'Não foi possível entrar. Tente novamente.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Entrar na sua conta"
      subtitle="Continue de onde parou."
      footer={
        <>
          Ainda não tem conta?{' '}
          <Link to="/cadastro" className="font-medium text-ink underline underline-offset-2">
            Criar conta
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          value={form.email}
          onChange={handleChange}
          required
        />

        <Input
          label="Senha"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={form.password}
          onChange={handleChange}
          required
        />

        {error && (
          <p role="alert" className="rounded-[var(--radius-button)] border border-[#E9A79F] bg-[#FDF3F2] px-3 py-2 text-sm text-[#8C3A30]">
            {error}
          </p>
        )}

        <Button type="submit" loading={submitting} disabled={submitting} className="mt-1 w-full">
          Entrar
        </Button>
      </form>
    </AuthLayout>
  );
}
