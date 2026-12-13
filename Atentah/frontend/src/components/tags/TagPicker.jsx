import { useState } from 'react';
import { paletteOf } from '../../utils/constants.js';
import { tagService } from '../../services/tagService.js';
import { useToast } from '../../contexts/ToastContext.jsx';

/**
 * Seleção de etiquetas com criação rápida.
 * value = lista de ids selecionados.
 */
export default function TagPicker({ tags, value = [], onChange, onTagsChanged, allowCreate = true }) {
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const selected = new Set(value);

  function toggle(tagId) {
    const next = new Set(selected);
    if (next.has(tagId)) next.delete(tagId);
    else next.add(tagId);
    onChange([...next]);
  }

  async function handleCreate(event) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) return;

    setSaving(true);
    try {
      const tag = await tagService.create({ name: trimmed, color: 'gray' });
      onTagsChanged?.();
      onChange([...value, tag.id]);
      setName('');
      setCreating(false);
      toast.success('Etiqueta criada.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink">Etiquetas</span>

      {tags.length === 0 && !creating && (
        <p className="text-xs text-ink-soft">Nenhuma etiqueta ainda.</p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => {
          const palette = paletteOf(tag.color);
          const isSelected = selected.has(tag.id);
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => toggle(tag.id)}
              aria-pressed={isSelected}
              className="rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: isSelected ? palette.base : palette.soft,
                borderColor: palette.base,
                color: isSelected ? '#FAF9F6' : palette.ink,
              }}
            >
              {tag.name}
            </button>
          );
        })}

        {allowCreate && !creating && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="rounded-full border border-dashed border-line px-2.5 py-1 text-xs text-ink-soft hover:text-ink"
          >
            + nova
          </button>
        )}
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="flex items-center gap-2">
          <input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nome da etiqueta"
            className="w-40 rounded-[var(--radius-button)] border border-line bg-card px-2 py-1.5 text-xs"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-[var(--radius-button)] bg-ink px-2.5 py-1.5 text-xs font-medium text-ink-inverse disabled:opacity-60"
          >
            Criar
          </button>
          <button
            type="button"
            onClick={() => setCreating(false)}
            className="text-xs text-ink-soft hover:text-ink"
          >
            cancelar
          </button>
        </form>
      )}
    </div>
  );
}
