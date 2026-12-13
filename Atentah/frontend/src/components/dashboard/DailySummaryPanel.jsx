import { formatDateLongBR, formatTimeBR } from '../../utils/format.js';
import { ColorDot } from '../ui/Display.jsx';

/**
 * Painel do resumo diário: separa as tarefas sem horário da linha do tempo,
 * exatamente como a especificação pede.
 */
export default function DailySummaryPanel({ date, onDateChange, data, loading }) {
  return (
    <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg text-ink">Resumo do dia</h2>
          <p className="mt-0.5 text-xs capitalize text-ink-soft">{formatDateLongBR(date)}</p>
        </div>
        <input
          type="date"
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
          className="rounded-[var(--radius-button)] border border-line bg-paper px-2 py-1.5 text-xs text-ink"
          aria-label="Escolher data do resumo"
        />
      </header>

      {loading && <p className="mt-4 text-sm text-ink-soft">Carregando…</p>}

      {!loading && data && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="text-xs uppercase tracking-wide text-ink-soft">Tarefas sem horário</h3>
            {data.tasksWithoutTime.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">Nenhuma tarefa com prazo neste dia.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {data.tasksWithoutTime.map((task) => (
                  <li key={task.id} className="flex items-start gap-2 text-sm text-ink">
                    <ColorDot color={task.status === 'DONE' ? 'leaf' : 'sky'} className="mt-1.5" />
                    <span className={task.status === 'DONE' ? 'line-through text-ink-soft' : ''}>
                      {task.title}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-wide text-ink-soft">Linha do tempo</h3>
            {data.timeline.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">Nenhum evento neste dia.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {data.timeline.map((item) => (
                  <li key={item.id} className="flex items-start gap-2 text-sm text-ink">
                    <span className="w-12 shrink-0 text-xs text-ink-soft">
                      {item.allDay ? 'dia' : formatTimeBR(item.startAt)}
                    </span>
                    <span>{item.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
