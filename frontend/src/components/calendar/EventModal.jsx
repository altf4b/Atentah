import { useEffect, useRef, useState } from "react";
import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";
import { colors } from "../projects/projectOptions.js";

const field = "mt-1 w-full rounded-lg border border-line bg-card px-3 py-2";
const repeat = {
  NONE: "Não se repete",
  DAILY: "Diariamente",
  WEEKLY: "Semanalmente",
  MONTHLY: "Mensalmente",
  YEARLY: "Anualmente",
};

// Converte para o formato do campo datetime-local (horário do computador)
function toLocal(date) {
  const d = new Date(date);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function EventModal({
  event,
  projects,
  tags,
  error,
  onSave,
  onDelete,
  onClose,
}) {
  const ref = useRef(null);
  const [allDay, setAllDay] = useState(event.allDay ?? false);
  const initial = (value) =>
    event.allDay ? value.slice(0, 10) : toLocal(value);
  const [start, setStart] = useState(() => initial(event.startDate));
  const [end, setEnd] = useState(() => initial(event.endDate));

  useEffect(() => ref.current.showModal(), []);

  const shown = (v) =>
    allDay ? v.slice(0, 10) : v.length > 10 ? v : `${v}T09:00`;
  const toApi = (v) =>
    allDay ? `${shown(v)}T00:00:00.000Z` : new Date(shown(v)).toISOString();

  function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = Object.fromEntries(form);
    onSave({
      ...data,
      allDay,
      startDate: toApi(start),
      endDate: toApi(end),
      projectId: data.projectId ? Number(data.projectId) : null,
      tagIds: form.getAll("tagIds").map(Number),
      recurrenceInterval: Number(data.recurrenceInterval),
      recurrenceUntil: data.recurrenceUntil || null,
    });
  }

  const select = (label, name, value, options) => (
    <label className="block text-sm font-medium">
      {label}
      <select name={name} defaultValue={value} className={field}>
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-full max-w-md rounded-xl border border-line bg-card p-6 text-ink"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-2xl">
          {event.id ? "Editar evento" : "Novo evento"}
        </h2>
        {event.id && event.recurrenceType !== "NONE" && (
          <p className="text-sm text-muted">
            As alterações valem para todas as repetições.
          </p>
        )}
        <Input
          label="Título"
          name="title"
          defaultValue={event.title}
          maxLength={150}
          required
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={allDay}
            onChange={(e) => setAllDay(e.target.checked)}
          />
          Dia inteiro
        </label>
        <Input
          label="Início"
          type={allDay ? "date" : "datetime-local"}
          value={shown(start)}
          onChange={(e) => setStart(e.target.value)}
          required
        />
        <Input
          label="Fim"
          type={allDay ? "date" : "datetime-local"}
          value={shown(end)}
          onChange={(e) => setEnd(e.target.value)}
          required
        />
        {select("Projeto", "projectId", event.projectId ?? "", [
          ["", "Sem projeto"],
          ...projects.map((p) => [p.id, p.name]),
        ])}
        {select(
          "Cor",
          "color",
          event.color || "sky",
          Object.entries(colors).map(([k, c]) => [k, c.label]),
        )}
        {select(
          "Repetição",
          "recurrenceType",
          event.recurrenceType || "NONE",
          Object.entries(repeat),
        )}
        <Input
          label="Repetir a cada (dias, semanas...)"
          name="recurrenceInterval"
          type="number"
          min={1}
          max={99}
          defaultValue={event.recurrenceInterval || 1}
          required
        />
        <Input
          label="Repetir até (opcional)"
          name="recurrenceUntil"
          type="date"
          defaultValue={event.recurrenceUntil?.slice(0, 10)}
        />
        <fieldset className="flex flex-wrap gap-3">
          <legend className="text-sm font-medium">Tags</legend>
          {tags.map((tag) => (
            <label key={tag.id} className="flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                name="tagIds"
                value={tag.id}
                defaultChecked={event.tags?.some((t) => t.id === tag.id)}
              />
              {tag.name}
            </label>
          ))}
        </fieldset>
        <label className="block text-sm font-medium">
          Descrição
          <textarea
            name="description"
            defaultValue={event.description}
            maxLength={5000}
            rows={3}
            className={field}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-coral-dark">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit">Salvar</Button>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          {event.id && (
            <Button variant="secondary" onClick={onDelete}>
              Excluir
            </Button>
          )}
        </div>
      </form>
    </dialog>
  );
}
