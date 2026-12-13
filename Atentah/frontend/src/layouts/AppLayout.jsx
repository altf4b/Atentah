import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useFocus } from '../contexts/FocusContext.jsx';
import Button from '../components/ui/Button.jsx';
import FocusWidget from '../components/focus/FocusWidget.jsx';

/**
 * Moldura da área autenticada: topbar + sidebar + conteúdo.
 * O menu lista apenas módulos realmente implementados — nada de botão sem função.
 * Fase 3 acrescenta o atalho de Foco na topbar (um widget fixo, sem redesenho da navegação).
 */
const NAV_ITEMS = [
  { label: 'Início', to: '/inicio' },
  { label: 'Projetos', to: '/projetos' },
  { label: 'Calendário', to: '/calendario' },
  { label: 'Foco', to: '/foco' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { timer } = useFocus();
  const [focusOpen, setFocusOpen] = useState(false);

  async function handleLogout() {
    await logout();
    toast.info('Sessão encerrada.');
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      {/* Topbar */}
      <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cat-amber" aria-hidden="true" />
            <span className="font-display text-lg font-semibold tracking-tight">Atentah</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setFocusOpen((current) => !current)}
              aria-expanded={focusOpen}
              className="rounded-full border border-line bg-card px-3 py-1.5 text-xs text-ink transition-colors hover:border-ink-soft/40 hover:bg-white"
            >
              <span className="tabular-nums">{timer.timeLabel}</span>
              <span className="ml-2 text-ink-soft">{timer.running ? 'focando' : 'foco'}</span>
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-ink">{user?.name}</p>
              <p className="text-xs leading-tight text-ink-soft">{user?.email}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Navegação mobile: a sidebar some abaixo de md, então o menu vira uma faixa simples */}
      <nav
        aria-label="Navegação principal (mobile)"
        className="flex gap-1 overflow-x-auto border-b border-line px-4 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              [
                'shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors',
                isActive ? 'bg-ink text-ink-inverse' : 'text-ink-soft hover:bg-black/5 hover:text-ink',
              ].join(' ')
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mx-auto flex w-full max-w-7xl flex-1 px-4 sm:px-6">
        {/* Sidebar */}
        <aside className="hidden w-56 shrink-0 border-r border-line py-8 pr-4 md:block">
          <nav className="space-y-1" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'block rounded-[var(--radius-button)] px-3 py-2 text-sm transition-colors',
                    isActive ? 'bg-ink text-ink-inverse' : 'text-ink-soft hover:bg-black/5 hover:text-ink',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <p className="mt-8 border-t border-line pt-4 text-xs leading-relaxed text-ink-soft">
            Fase 3: projetos, tarefas, calendário, painel e foco. Rotinas e Objetivos ficaram
            fora do escopo aprovado.
          </p>
        </aside>

        {/* Conteúdo */}
        <main className="min-w-0 flex-1 py-8 md:pl-8">
          <Outlet />
        </main>
      </div>

      <FocusWidget open={focusOpen} onClose={() => setFocusOpen(false)} />
    </div>
  );
}
