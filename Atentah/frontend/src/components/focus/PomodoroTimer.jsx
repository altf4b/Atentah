import Button from '../ui/Button.jsx';
import { Badge, ProgressBar } from '../ui/Display.jsx';
import { useFocus } from '../../contexts/FocusContext.jsx';
import { PHASE_LABELS } from '../../hooks/useFocusTimer.js';

const PHASES = ['focus', 'shortBreak', 'longBreak'];

/** Relógio do Pomodoro. Toda a lógica está em useFocusTimer (baseada em timestamp). */
export default function PomodoroTimer({ compact = false }) {
  const { timer, activeTask } = useFocus();

  return (
    <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-card p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg text-ink">Pomodoro</h2>
          <Badge color={timer.isFocus ? 'coral' : 'mint'}>{timer.phaseLabel}</Badge>
        </div>
        <span className="text-xs text-ink-soft">{timer.sessions} sessão(ões) concluída(s)</span>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {PHASES.map((phase) => (
          <button
            key={phase}
            type="button"
            onClick={() => timer.switchPhase(phase)}
            aria-pressed={timer.phase === phase}
            className={[
              'rounded-full border px-3 py-1 text-xs transition-colors',
              timer.phase === phase
                ? 'border-ink bg-ink text-ink-inverse'
                : 'border-line bg-paper text-ink-soft hover:border-ink-soft/40 hover:text-ink',
            ].join(' ')}
          >
            {PHASE_LABELS[phase]}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-line bg-paper px-4 py-6">
        <p className={['font-display tabular-nums text-ink', compact ? 'text-4xl' : 'text-6xl'].join(' ')}>
          {timer.timeLabel}
        </p>

        <div className="w-full max-w-sm">
          <ProgressBar value={timer.progress * 100} color={timer.isFocus ? 'coral' : 'mint'} />
        </div>

        <p className="text-xs text-ink-soft">
          {activeTask ? `Tarefa: ${activeTask.title}` : 'Nenhuma tarefa associada'}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {timer.running ? (
          <Button onClick={timer.pause} className="min-w-28">
            Pausar
          </Button>
        ) : (
          <Button onClick={timer.start} className="min-w-28">
            {timer.progress > 0 ? 'Retomar' : 'Iniciar'}
          </Button>
        )}

        <Button variant="secondary" onClick={timer.reset}>
          Reiniciar
        </Button>

        <Button variant="ghost" onClick={timer.skip}>
          Pular fase
        </Button>
      </div>
    </section>
  );
}
