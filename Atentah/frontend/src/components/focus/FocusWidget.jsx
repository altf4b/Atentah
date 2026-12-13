import { Link } from 'react-router-dom';
import Button from '../ui/Button.jsx';
import { useFocus } from '../../contexts/FocusContext.jsx';

/** Atalho compacto de foco, aberto pela topbar. */
export default function FocusWidget({ open, onClose }) {
  const { timer } = useFocus();

  if (!open) return null;

  return (
    <div className="fixed bottom-5 right-5 z-30 w-[min(18rem,calc(100vw-2.5rem))] rounded-[var(--radius-card)] border border-line bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-soft">{timer.phaseLabel}</p>
          <p className="font-display text-2xl tabular-nums text-ink">{timer.timeLabel}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar atalho de foco"
          className="rounded-full p-1 text-ink-soft transition-colors hover:bg-black/5 hover:text-ink"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        {timer.running ? (
          <Button size="sm" onClick={timer.pause}>
            Pausar
          </Button>
        ) : (
          <Button size="sm" onClick={timer.start}>
            Iniciar
          </Button>
        )}
        <Link
          to="/foco"
          onClick={onClose}
          className="rounded-[var(--radius-button)] border border-line px-3 py-1.5 text-xs text-ink transition-colors hover:bg-black/5"
        >
          Abrir Foco
        </Link>
      </div>
    </div>
  );
}
