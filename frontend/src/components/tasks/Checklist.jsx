import { useState } from "react";
import * as service from "../../services/checklistService.js";
import Button from "../common/Button.jsx";

const field = "flex-1 rounded-lg border border-line bg-card px-2 py-1 text-sm";

export default function Checklist({ task, onChange }) {
  const [items, setItems] = useState(task.checklistItems || []);
  const [error, setError] = useState("");

  async function run(action, apply) {
    setError("");
    try {
      const res = await action();
      setItems((current) => apply(current, res?.data));
      onChange();
    } catch (err) {
      setError(err.message);
    }
  }

  const replace = (list, item) =>
    list.map((i) => (i.id === item.id ? item : i));

  function handleAdd(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = new FormData(form).get("title").trim();
    if (!title) return;
    run(
      () => service.addItem(task.id, title),
      (list, item) => [...list, item],
    );
    form.reset();
  }

  return (
    <section className="mt-6 space-y-2">
      <h3 className="text-lg">
        Checklist ({items.filter((i) => i.completed).length}/{items.length})
      </h3>
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={item.completed}
            aria-label={`Concluir ${item.title}`}
            onChange={() => run(() => service.toggleItem(item.id), replace)}
          />
          <input
            defaultValue={item.title}
            maxLength={200}
            aria-label="Texto do item"
            className={field}
            onBlur={(e) => {
              const title = e.target.value.trim();
              if (title && title !== item.title)
                run(() => service.renameItem(item.id, title), replace);
            }}
          />
          <Button
            variant="secondary"
            aria-label={`Excluir ${item.title}`}
            onClick={() =>
              run(
                () => service.removeItem(item.id),
                (list) => list.filter((i) => i.id !== item.id),
              )
            }
          >
            ×
          </Button>
        </div>
      ))}
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          name="title"
          maxLength={200}
          placeholder="Novo item"
          aria-label="Novo item"
          className={field}
        />
        <Button type="submit" variant="secondary">
          Adicionar
        </Button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-coral-dark">
          {error}
        </p>
      )}
    </section>
  );
}
