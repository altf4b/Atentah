import Button from "../common/Button.jsx";
import Card from "../common/Card.jsx";
import { colors } from "../projects/projectOptions.js";

export default function RoutineCard({ routine, onComplete, onEdit, onToggle, onDelete }) {
  return (
    <Card className="space-y-3">
      <span className={`inline-block rounded-full px-3 py-1 text-xs ${colors[routine.color]?.style}`}>
        {routine.isActive ? "Ativa" : "Inativa"}
      </span>
      <h2 className="text-xl break-words">{routine.name}</h2>
      <p className="text-sm text-muted">{routine.description}</p>
      <p className="text-xs text-muted">Constância (30 dias): {routine.consistency}%</p>
      <progress value={routine.consistency} max="100" className="h-2 w-full accent-ink" aria-label="Constância" />

      {routine.items.map((item) => (
        <label key={item.id} className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={item.doneToday}
            disabled={!routine.isActive || !item.scheduledToday}
            onChange={(e) => onComplete(item.id, e.target.checked)} />
          <span className={item.scheduledToday ? "" : "text-muted"}>
            {item.title} {item.startTime && `· ${item.startTime}`}
          </span>
        </label>
      ))}

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onEdit}>Editar</Button>
        <Button variant="secondary" onClick={onToggle}>{routine.isActive ? "Desativar" : "Ativar"}</Button>
        <Button variant="secondary" onClick={onDelete}>Excluir</Button>
      </div>
    </Card>
  );
}