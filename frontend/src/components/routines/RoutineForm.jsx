import { useState } from "react";
import Button from "../common/Button.jsx";
import Card from "../common/Card.jsx";
import Input from "../common/Input.jsx";
import { colors } from "../projects/projectOptions.js";

const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const field = "rounded-lg border border-line bg-card px-2 py-1 text-sm";
const blank = () => ({ key: crypto.randomUUID(), title: "", startTime: "", endTime: "", days: [0, 1, 2, 3, 4, 5, 6] });

export default function RoutineForm({ routine, onSave, onCancel }) {
  const [items, setItems] = useState(
    () => routine.items?.map((i) => ({ ...i, key: i.id })) ?? [blank()]
  );

  const change = (key, values) =>
    setItems(items.map((i) => (i.key === key ? { ...i, ...values } : i)));

  function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    onSave({
      name: data.name,
      description: data.description,
      color: data.color,
      isActive: routine.isActive ?? true,
      items: items.map((i) => ({ ...i, startTime: i.startTime || null, endTime: i.endTime || null })),
    });
  }

  return (
    <Card className="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Nome" name="name" defaultValue={routine.name} maxLength={100} required />
        <Input label="Descrição" name="description" defaultValue={routine.description} maxLength={1000} />
        <label className="block text-sm font-medium">
          Cor
          <select name="color" defaultValue={routine.color || "sky"} className={`${field} ml-2`}>
            {Object.entries(colors).map(([key, c]) => <option key={key} value={key}>{c.label}</option>)}
          </select>
        </label>

        {items.map((item) => (
          <fieldset key={item.key} className="space-y-2 rounded-xl border border-line p-3">
            <div className="flex flex-wrap gap-2">
              <input value={item.title} onChange={(e) => change(item.key, { title: e.target.value })}
                placeholder="Atividade" aria-label="Atividade" maxLength={150} required className={`${field} flex-1`} />
              <input type="time" value={item.startTime || ""} aria-label="Início" className={field}
                onChange={(e) => change(item.key, { startTime: e.target.value })} />
              <input type="time" value={item.endTime || ""} aria-label="Fim" className={field}
                onChange={(e) => change(item.key, { endTime: e.target.value })} />
              <Button variant="secondary" aria-label="Remover atividade"
                onClick={() => setItems(items.filter((i) => i.key !== item.key))}>×</Button>
            </div>
            <div className="flex flex-wrap gap-3">
              {weekdays.map((label, day) => (
                <label key={day} className="flex items-center gap-1 text-xs">
                  <input type="checkbox" checked={item.days.includes(day)}
                    onChange={(e) => change(item.key, {
                      days: e.target.checked ? [...item.days, day] : item.days.filter((d) => d !== day),
                    })} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <Button variant="secondary" onClick={() => setItems([...items, blank()])}>Adicionar atividade</Button>
        <div className="flex gap-2">
          <Button type="submit">Salvar</Button>
          <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        </div>
      </form>
    </Card>
  );
}