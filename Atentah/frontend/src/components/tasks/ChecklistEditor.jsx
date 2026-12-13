import { useState } from 'react';
import { ProgressBar } from '../ui/Display.jsx';
import { taskService } from '../../services/taskService.js';
import { useToast } from '../../contexts/ToastContext.jsx';

/**
 * Checklist da tarefa.
 * Todas as ações chamam a API imediatamente (nada fica só na tela)
 * e devolvem a tarefa atualizada para o drawer.
 */
export default function ChecklistEditor({ task, onTaskUpdated }) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [busy, setBusy] = useState(false);

  const { done, total } = task.checklistProgress;

  async function run(action) {
    setBusy(true);
    try {
      const updated = await action();
      onTaskUpdated(updated);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleAdd(event) {
    event.preventDefault();
    if (title.trim().length === 0) return;
    await run(() => taskService.addChecklistItem(task.id, title.trim()));
    setTitle('');
  }

  return (
    <section className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-paper p-3">
      <header className="flex items-center justify-between">
        <h3 className="font-display text-sm text-ink">Checklist</h3>
        <span className="text-xs text-ink-soft">
          {done}/{total}
        </span>
      </header>

      {total > 0 && <ProgressBar value={total === 0 ? 0 : (done / total) * 100} color="leaf" />}

      <ul className="flex flex-col gap-1">
        {task.checklist.map((item) => (
          <li key={item.id} className="group flex items-center gap-2 rounded-[var(--radius-button)] px-1 py-1 hover:bg-black/[0.03]">
            <input
              type="checkbox"
              checked={item.completed}
              disabled={busy}
              onChange={() => run(() => taskService.toggleChecklistItem(task.id, item.id))}
              className="h-4 w-4 shrink-0 rounded border-line accent-[#2C2A29]"
              aria-label={`Concluir ${item.title}`}
            />

            {editingId === item.id ? (
              <input
                autoFocus
                value={editingValue}
                onChange={(event) => setEditingValue(event.target.value)}
                onBlur={() => {
                  const value = editingValue.trim();
                  setEditingId(null);
                  if (value && value !== item.title) {
                    run(() => taskService.updateChecklistItem(task.id, item.id, value));
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') event.currentTarget.blur();
                  if (event.key === 'Escape') setEditingId(null);
                }}
                className="min-w-0 flex-1 rounded border border-line bg-card px-1.5 py-0.5 text-sm"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setEditingValue(item.title);
                }}
                className={[
                  'min-w-0 flex-1 text-left text-sm',
                  item.completed ? 'text-ink-soft line-through' : 'text-ink',
                ].join(' ')}
              >
                {item.title}
              </button>
            )}

            <button
              type="button"
              onClick={() => run(() => taskService.removeChecklistItem(task.id, item.id))}
              className="text-xs text-ink-soft opacity-0 transition-opacity hover:text-[#8C3A30] group-hover:opacity-100"
              aria-label={`Excluir ${item.title}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleAdd} className="mt-1 flex gap-2">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Adicionar item…"
          className="min-w-0 flex-1 rounded-[var(--radius-button)] border border-line bg-card px-2 py-1.5 text-sm"
        />
        <button
          type="submit"
          disabled={busy || title.trim().length === 0}
          className="rounded-[var(--radius-button)] bg-ink px-3 py-1.5 text-xs font-medium text-ink-inverse disabled:opacity-50"
        >
          Adicionar
        </button>
      </form>
    </section>
  );
}
