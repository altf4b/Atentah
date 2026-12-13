import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import AuthLayout from '../layouts/AuthLayout.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { ApiError } from '../services/api.js';

const EMPTY_FORM = { name: '', email: '', password: '', passwordConfirm: '' };

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});

    // Validação local mínima: o backend é a autoridade (Zod)
    if (form.password !== form.passwordConfirm) {
      setFieldErrors({ passwordConfirm: 'As senhas não coincidem.' });
      return;
    }

    setSubmitting(true);
    try {
      const user = await register(form);
      toast.success(`Conta criada. Bem-vindo, ${user.name.split(' ')[0]}!`);
      navigate('/inicio', { replace: true });
    } catch (apiError) {
      if (apiError instanceof ApiError) {
        if (apiError.errors?.length) {
          const mapped = {};
          for (const item of apiError.errors) mapped[item.field] = item.message;
          setFieldErrors(mapped);
        }
        setError(apiError.message);
      } else {
        setError('Não foi possível criar a conta. Tente novamente.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Criar sua conta"
      subtitle="Leva menos de um minuto."
      footer={
        <>
          Já tem conta?{' '}
          <Link to="/login" className="font-medium text-ink underline underline-offset-2">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Nome"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Como devemos chamar você?"
          value={form.name}
          onChange={handleChange}
          error={fieldErrors.name}
          required
        />

        <Input
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
          required
        />

        <Input
          label="Senha"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo de 8 caracteres"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
          hint="Use pelo menos 8 caracteres."
          required
        />

        <Input
          label="Confirmar senha"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          placeholder="Repita a senha"
          value={form.passwordConfirm}
          onChange={handleChange}
          error={fieldErrors.passwordConfirm}
          required
        />

        {error && !Object.keys(fieldErrors).length && (
          <p role="alert" className="rounded-[var(--radius-button)] border border-[#E9A79F] bg-[#FDF3F2] px-3 py-2 text-sm text-[#8C3A30]">
            {error}
          </p>
        )}

        <Button type="submit" loading={submitting} disabled={submitting} className="mt-1 w-full">
          Criar conta
        </Button>
      </form>
    </AuthLayout>
  );
}
