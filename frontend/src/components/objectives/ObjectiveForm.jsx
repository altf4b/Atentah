import { useState } from "react";
import Button from "../common/Button.jsx";
import Card from "../common/Card.jsx";
import Input from "../common/Input.jsx";
import { horizons } from "./objectiveOptions.js";

const field = "mt-1 w-full rounded-lg border border-line bg-card px-3 py-2";

export default function ObjectiveForm({ objective, projects, tasks, onSave, onCancel }) {
  const [type, setType] = useState(objective.progressType || "NUMERIC");

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form);
    onSave({
      ...data,
      progressType: type,
      targetValue: type === "NUMERIC" ? Number(data.targetValue) : null,
      deadline: data.deadline || null,
      projectIds: form.getAll("projectIds").map(Number),
      taskIds: form.getAll("taskIds").map(Number),
    });
  }

  const checks = (label, name, options, selected, text) => (
    <fieldset className="max-h-32 overflow-y-auto">
      <legend className="text-sm font-medium">{label}</legend>
      {options.map((o) => (
        <label key={o.id} className="flex items-center gap-2 text-sm">
          <input type="checkbox" name={name} value={o.id} defaultChecked={selected?.some((s) => s.id === o.id)} />
          {o[text]}
        </label>
      ))}
    </fieldset>
  );

  return (
    <Card className="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Título" name="title" defaultValue={objective.title} maxLength={150} required />
        <Input label="Descrição" name="description" defaultValue={objective.description} maxLength={2000} />
        <label className="block text-sm font-medium">
          Horizonte
          <select name="horizon" defaultValue={objective.horizon || "SHORT_TERM"} className={field}>
            {Object.entries(horizons).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Como medir
          <select value={type} onChange={(e) => setType(e.target.value)} className={field}>
            <option value="NUMERIC">Valor numérico</option>
            <option value="MILESTONES">Marcos (etapas)</option>
          </select>
        </label>
        {type === "NUMERIC" && (
          <Input label="Meta" name="targetValue" type="number" min="0.01" step="any"
            defaultValue={objective.targetValue ?? ""} required />
        )}
        <Input label="Prazo" name="deadline" type="date" defaultValue={objective.deadline?.slice(0, 10)} />
        {checks("Projetos relacionados", "projectIds", projects, objective.projects, "name")}
        {checks("Tarefas relacionadas", "taskIds", tasks, objective.tasks, "title")}
        <div className="flex gap-2">
          <Button type="submit">Salvar</Button>
          <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        </div>
      </form>
    </Card>
  );
}