import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { Select } from '../ui/Fields.jsx';
import { COLOR_KEYS, paletteOf } from '../../utils/constants.js';
import { tagService } from '../../services/tagService.js';
import { useToast } from '../../contexts/ToastContext.jsx';

/** Gerenciamento das etiquetas do usuário: renomear, trocar cor e excluir. */
export default function TagManagerModal({ open, onClose, tags, onChanged }) {
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);

  async function handleRename(tag, name) {
    if (!name.trim() || name.trim() === tag.name) return;
    setBusyId(tag.id);
    try {
      await tagService.update(tag.id, { name: name.trim(), color: tag.color });
      onChanged?.();
      toast.success('Etiqueta atualizada.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleColor(tag, color) {
    setBusyId(tag.id);
    try {
      await tagService.update(tag.id, { name: tag.name, color });
      onChanged?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(tag) {
    setBusyId(tag.id);
    try {
      await tagService.remove(tag.id);
      onChanged?.();
      toast.info('Etiqueta excluída.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Etiquetas"
      description="Renomeie, mude a cor ou exclua etiquetas. Elas são compartilhadas entre tarefas e eventos."
    >
      {tags.length === 0 ? (
        <p className="text-sm text-ink-soft">
          Você ainda não tem etiquetas. Crie uma ao editar uma tarefa.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {tags.map((tag) => (
            <li key={tag.id} className="flex items-center gap-2 py-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: paletteOf(tag.color).base }}
                aria-hidden="true"
              />
              <input
                defaultValue={tag.name}
                onBlur={(event) => handleRename(tag, event.target.value)}
                className="min-w-0 flex-1 rounded-[var(--radius-button)] border border-transparent bg-transparent px-2 py-1 text-sm hover:border-line focus:border-line"
                aria-label={`Nome da etiqueta ${tag.name}`}
              />
              <Select
                aria-label="Cor"
                value={tag.color}
                onChange={(event) => handleColor(tag, event.target.value)}
                className="w-28 py-1 text-xs"
              >
                {COLOR_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {paletteOf(key).label}
                  </option>
                ))}
              </Select>
              <Button
                variant="ghost"
                size="sm"
                loading={busyId === tag.id}
                onClick={() => handleDelete(tag)}
              >
                Excluir
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      </div>
    </Modal>
  );
}
