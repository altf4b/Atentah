import { parseDateOnly } from '../../utils/format.js';

const LEVEL_COLORS = ['#EDEBE4', '#D5EDD6', '#A9DCA9', '#72C576', '#3E9A45'];

function levelFor(count, max) {
  if (count <= 0) return 0;
  if (max <= 1) return 2;
  const ratio = count / max;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

/**
 * Mapa de consistência (estilo GitHub).
 * Recebe a série diária vinda de GET /dashboard/activity — nada é fixo.
 */
export default function Heatmap({ activity = [], days = 365 }) {
  const max = Math.max(1, ...activity.map((item) => item.count));

  // Agrupa em colunas de semana (domingo → sábado)
  const weeks = [];
  let currentWeek = null;

  for (const item of activity) {
    const date = parseDateOnly(item.date);
    const weekday = date.getDay();

    if (!currentWeek || weekday === 0) {
      currentWeek = new Array(7).fill(null);
      weeks.push(currentWeek);
    }
    currentWeek[weekday] = item;
  }

  const months = weeks.map((week, index) => {
    const first = week.find(Boolean);
    if (!first) return null;
    const label = new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(parseDateOnly(first.date));
    if (index === 0) return label;
    const previous = weeks[index - 1].find(Boolean);
    const previousLabel = previous
      ? new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(parseDateOnly(previous.date))
      : null;
    return label !== previousLabel ? label : null;
  });

  const total = activity.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-lg text-ink">Consistência</h2>
        <p className="text-xs text-ink-soft">
          {total} tarefa(s) concluída(s) nos últimos {days} dias
        </p>
      </header>

      <div className="mt-4 overflow-x-auto pb-1">
        <div className="flex gap-[3px]">
          {/* Rótulos de dia da semana */}
          <div className="mr-1 flex flex-col gap-[3px] pt-[14px] text-[9px] text-ink-soft">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((label, index) => (
              <span key={label} className="h-3 leading-3">
                {index % 2 === 1 ? label : ''}
              </span>
            ))}
          </div>

          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-[3px]">
              <span className="h-3 text-[9px] leading-3 text-ink-soft">{months[weekIndex] ?? ''}</span>
              {week.map((day, dayIndex) => (
                <span
                  key={dayIndex}
                  title={
                    day
                      ? `${new Intl.DateTimeFormat('pt-BR').format(parseDateOnly(day.date))} · ${day.count} tarefa(s)`
                      : ''
                  }
                  className="h-3 w-3 rounded-[2px] border border-black/5"
                  style={{ backgroundColor: day ? LEVEL_COLORS[levelFor(day.count, max)] : 'transparent' }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <footer className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-ink-soft">
        menos
        {LEVEL_COLORS.map((color) => (
          <span
            key={color}
            className="h-3 w-3 rounded-[2px] border border-black/5"
            style={{ backgroundColor: color }}
          />
        ))}
        mais
      </footer>
    </section>
  );
}
