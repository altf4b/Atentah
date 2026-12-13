/**
 * Moldura das telas públicas (login e cadastro).
 * Duas colunas no desktop, uma no mobile — sem sombras fortes, apenas bordas.
 */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
        {/* Apresentação */}
        <aside className="hidden flex-col justify-between border-r border-line px-12 py-12 lg:flex">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cat-amber" aria-hidden="true" />
            <span className="font-display text-xl font-semibold tracking-tight">Atentah</span>
          </div>

          <div className="max-w-md">
            <h1 className="font-display text-4xl leading-tight text-ink">
              Foque no que importa.
            </h1>
            <p className="mt-4 text-ink-soft">
              Organize o seu dia com clareza e concentração: tarefas, projetos, calendário e
              ferramentas de foco em um só lugar.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-ink-soft">
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-coral" aria-hidden="true" />
                Tarefas e quadros Kanban por projeto
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-sky" aria-hidden="true" />
                Calendário com prazos e feriados nacionais
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-leaf" aria-hidden="true" />
                Pomodoro com sons ambientes e notificações
              </li>
            </ul>
          </div>

          <p className="text-xs text-ink-soft">
            Atentah — produtividade e organização pessoal.
          </p>
        </aside>

        {/* Formulário */}
        <main className="flex items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center gap-2 lg:hidden">
              <span className="h-2.5 w-2.5 rounded-full bg-cat-amber" aria-hidden="true" />
              <span className="font-display text-lg font-semibold tracking-tight">Atentah</span>
            </div>

            <h2 className="font-display text-2xl text-ink">{title}</h2>
            {subtitle && <p className="mt-1.5 text-sm text-ink-soft">{subtitle}</p>}

            <div className="mt-7">{children}</div>

            {footer && <div className="mt-6 text-sm text-ink-soft">{footer}</div>}
          </div>
        </main>
      </div>
    </div>
  );
}
