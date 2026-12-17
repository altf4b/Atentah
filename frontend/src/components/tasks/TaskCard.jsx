import { priorities, statuses } from "./taskOptions.js";

const formatDate = (value) => value.slice(0, 10).split("-").reverse().join("/");

export default function TaskCard({ task, onOpen, onMove }) {
  return (
    <article
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
      className="cursor-grab space-y-2 rounded-xl border border-line bg-card p-3"
    >
      <button onClick={onOpen} className="w-full text-left text-sm font-medium break-words">
        {task.title}
      </button>
      <p className="text-xs text-muted">
        {priorities[task.priority]}
        {task.dueDate && ` · Prazo: ${formatDate(task.dueDate)}`}
        {task.checklistItems?.length > 0 && (
          <p className="text-xs text-muted">
            Checklist: {task.checklistItems.filter((i) => i.completed).length}/{task.checklistItems.length}
          </p>
        )}
      </p>
      <select
        aria-label={`Status de ${task.title}`}
        value={task.status}
        onChange={(e) => onMove(e.target.value)}
        className="w-full rounded-lg border border-line bg-card p-1 text-xs"
      >
        {Object.entries(statuses).map(([key, label]) => (
          <option key={key} value={key}>{label}</option>
        ))}
      </select>
    </article>
  );
}