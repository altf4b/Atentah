import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper px-4 text-center">
      <p className="font-display text-5xl text-ink">404</p>
      <h1 className="font-display text-xl text-ink">Página não encontrada</h1>
      <p className="max-w-sm text-sm text-ink-soft">
        O endereço que você tentou abrir não existe no Atentah.
      </p>
      <Link
        to="/inicio"
        className="rounded-[var(--radius-button)] bg-ink px-4 py-2.5 text-sm font-medium text-ink-inverse"
      >
        Voltar para o início
      </Link>
    </div>
  );
}
