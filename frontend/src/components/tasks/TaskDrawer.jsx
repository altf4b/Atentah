import { useEffect, useRef } from "react";
import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";
import { priorities, statuses } from "./taskOptions.js";
import Checklist from "./Checklist.jsx";

const field = "mt-1 w-full rounded-lg border border-line bg-card px-3 py-2";

function Select({ label, name, value, options }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select name={name} defaultValue={value} className={field}>
        {options.map(([key, text]) => (
          <option key={key} value={key}>{text}</option>
        ))}
      </select>
    </label>
  );
}

export default function TaskDrawer({ task, projects, error, onSave, onDelete, onClose, onChecklistChange }) {
  const ref = useRef(null);
  useEffect(() => ref.current.showModal(), []);

  function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    onSave({
      ...data,
      projectId: data.projectId ? Number(data.projectId) : null,
      startDate: data.startDate || null,
      dueDate: data.dueDate || null,
    });
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-0 ml-auto h-full max-h-none w-full max-w-md border-l border-line bg-card p-6 text-ink"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-2xl">{task.id ? "Editar tarefa" : "Nova tarefa"}</h2>
        <Input label="Título" name="title" defaultValue={task.title} maxLength={150} required />
        <label className="block text-sm font-medium">
          Descrição
          <textarea name="description" defaultValue={task.description} maxLength={5000} rows={4} className={field} />
        </label>
        <Select label="Projeto" name="projectId" value={task.projectId ?? ""}
          options={[["", "Sem projeto"], ...projects.map((p) => [p.id, p.name])]} />
        <Select label="Status" name="status" value={task.status || "TODO"} options={Object.entries(statuses)} />
        <Select label="Prioridade" name="priority" value={task.priority || "NONE"} options={Object.entries(priorities)} />
        <Input label="Início" name="startDate" type="date" defaultValue={task.startDate?.slice(0, 10)} />
        <Input label="Prazo" name="dueDate" type="date" defaultValue={task.dueDate?.slice(0, 10)} />
        {error && <p role="alert" className="text-sm text-coral-dark">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit">Salvar</Button>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          {task.id && <Button variant="secondary" onClick={onDelete}>Excluir</Button>}
        </div>
      </form>
      {task.id && <Checklist task={task} onChange={onChecklistChange} />}
    </dialog>
  );
}