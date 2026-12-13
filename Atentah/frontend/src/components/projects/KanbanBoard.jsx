import { useState } from 'react';
import TaskCard from '../tasks/TaskCard.jsx';
import { KANBAN_COLUMNS } from '../../utils/constants.js';

/**
 * Quadro Kanban com as quatro colunas aprovadas.
 * Arrastar solta em outra coluna → PATCH /tasks/:id/status (persistido na hora).
 */
export default function KanbanBoard({ tasks, onMove, onOpenTask, onCreateTask }) {
  const [dragOver, setDragOver] = useState(null);

  function handleDrop(event, status) {
    event.preventDefault();
    setDragOver(null);
    const taskId = Number(event.dataTransfer.getData('text/plain'));
    if (!taskId) return;

    const task = tasks.find((item) => item.id === taskId);
    if (task && task.status !== status) onMove(taskId, status);
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      {KANBAN_COLUMNS.map((column) => {
        const columnTasks = tasks
          .filter((task) => task.status === column.key)
          .sort((a, b) => a.orderIndex - b.orderIndex);

        return (
          <section
            key={column.key}
            onDragOver={(event) => {
              event.preventDefault();
              setDragOver(column.key);
            }}
            onDragLeave={() => setDragOver((current) => (current === column.key ? null : current))}
            onDrop={(event) => handleDrop(event, column.key)}
            className={[
              'flex min-h-[16rem] flex-col gap-2 rounded-[var(--radius-card)] border p-2.5 transition-colors',
              dragOver === column.key ? 'border-ink/40 bg-black/[0.03]' : 'border-line bg-paper/60',
            ].join(' ')}
            aria-label={`Coluna ${column.label}`}
          >
            <header className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-ink">{column.label}</h2>
              <span className="rounded-full border border-line bg-card px-1.5 text-xs text-ink-soft">
                {columnTasks.length}
              </span>
            </header>

            <div className="flex flex-col gap-2">
              {columnTasks.map((task) => (
                <TaskCard key={task.id} task={task} onOpen={onOpenTask} onMove={onMove} />
              ))}
            </div>

            <button
              type="button"
              onClick={() => onCreateTask(column.key)}
              className="mt-auto rounded-[var(--radius-button)] border border-dashed border-line px-2 py-1.5 text-xs text-ink-soft transition-colors hover:border-ink-soft/50 hover:text-ink"
            >
              + nova tarefa
            </button>
          </section>
        );
      })}
    </div>
  );
}
