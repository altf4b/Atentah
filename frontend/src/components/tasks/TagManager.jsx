import { useState } from "react";
import * as service from "../../services/tagService.js";
import Button from "../common/Button.jsx";
import { colors } from "../projects/projectOptions.js";

const field = "min-w-0 rounded-lg border border-line bg-card px-2 py-1 text-sm";

export default function TagManager({ tags, onChange }) {
  const [error, setError] = useState("");

  async function run(action) {
    setError("");
    try {
      await action();
      onChange();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleSubmit(event, tag) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const ok = await run(() => (tag ? service.updateTag(tag.id, data) : service.createTag(data)));
    if (ok && !tag) form.reset();
  }

  return (
    <details className="mt-6">
      <summary className="cursor-pointer text-lg">Gerenciar tags</summary>
      <div className="mt-3 space-y-2">
        {[...tags, null].map((tag) => (
          <form key={tag?.id || "new"} onSubmit={(e) => handleSubmit(e, tag)} className="flex gap-2">
            <input name="name" defaultValue={tag?.name} placeholder="Nova tag" aria-label="Nome da tag"
              maxLength={40} required className={`${field} flex-1`} />
            <select name="color" defaultValue={tag?.color || "sky"} aria-label="Cor da tag" className={field}>
              {Object.entries(colors).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <Button type="submit" variant="secondary">{tag ? "Salvar" : "Criar"}</Button>
            {tag && (
              <Button variant="secondary" aria-label={`Excluir ${tag.name}`}
                onClick={() => window.confirm(`Excluir a tag "${tag.name}"?`) && run(() => service.deleteTag(tag.id))}>
                ×
              </Button>
            )}
          </form>
        ))}
        {error && <p role="alert" className="text-sm text-coral-dark">{error}</p>}
      </div>
    </details>
  );
}