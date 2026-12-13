import { Badge, ColorDot } from '../ui/Display.jsx';
import { paletteOf, TASK_PRIORITY_COLORS, TASK_PRIORITY_LABELS, TASK_STATUS_LABELS } from '../../utils/constants.js';
import { formatShortDate, isOverdue } from '../../utils/format.js';

/**
 * Cartão de tarefa do Kanban.
 * É arrastável (HTML5) e tem, como alternativa acessível, um seletor de status.
 */
export default function TaskCard({ task, onOpen, onMove }) {
  const overdue = isOverdue(task.dueDate) && task.status !== 'DONE';
  const visibleTags = task.tags.slice(0, 2);
  const extraTags = task.tags.length - visibleTags.length;

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', String(task.id));
        event.dataTransfer.effectAllowed = 'move';
      }}
      className="cursor-grab rounded-[var(--radius-card)] border border-line bg-card p-3 transition-shadow hover:border-ink-soft/40 active:cursor-grabbing"
    >
      <button type="button" onClick={() => onOpen(task)} className="w-full text-left">
        <div className="flex items-start gap-2">
          <ColorDot color={task.priority === 'NONE' ? 'gray' : TASK_PRIORITY_COLORS[task.priority]} />
          <p className="min-w-0 flex-1 text-sm font-medium leading-snug text-ink">{task.title}</p>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {task.priority !== 'NONE' && (
            <Badge color={TASK_PRIORITY_COLORS[task.priority]}>
              {TASK_PRIORITY_LABELS[task.priority]}
            </Badge>
          )}

          {task.dueDate && (
            <span
              className={[
                'rounded-full border px-2 py-0.5 text-xs',
                overdue ? 'border-[#E9A79F] bg-[#FDF3F2] text-[#8C3A30]' : 'border-line bg-paper text-ink-soft',
              ].join(' ')}
            >
              {formatShortDate(task.dueDate)}
            </span>
          )}

          {task.checklistProgress.total > 0 && (
            <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-xs text-ink-soft">
              ☑ {task.checklistProgress.done}/{task.checklistProgress.total}
            </span>
          )}
        </div>

        {task.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {visibleTags.map((tag) => {
              const palette = paletteOf(tag.color);
              return (
                <span
                  key={tag.id}
                  className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                  style={{ backgroundColor: palette.soft, color: palette.ink }}
                >
                  {tag.name}
                </span>
              );
            })}
            {extraTags > 0 && (
              <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] text-ink-soft">
                +{extraTags}
              </span>
            )}
          </div>
        )}
      </button>

      {/* Alternativa ao arrastar (acessibilidade / telas pequenas) */}
      <label className="mt-2 flex items-center gap-2 border-t border-line pt-2 text-[11px] text-ink-soft">
        mover para
        <select
          value={task.status}
          onChange={(event) => onMove(task.id, event.target.value)}
          className="flex-1 rounded-[var(--radius-button)] border border-line bg-paper px-1.5 py-1 text-[11px] text-ink"
        >
          {Object.entries(TASK_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}
