import { useEffect, useState } from 'react';
import Drawer from '../ui/Drawer.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import { Select, Textarea } from '../ui/Fields.jsx';
import TagPicker from '../tags/TagPicker.jsx';
import ChecklistEditor from './ChecklistEditor.jsx';
import { TASK_PRIORITY_LABELS, TASK_STATUS_LABELS } from '../../utils/constants.js';
import { taskService } from '../../services/taskService.js';
import { useToast } from '../../contexts/ToastContext.jsx';

const emptyForm = (projectId, status) => ({
  title: '',
  description: '',
  projectId: projectId ? String(projectId) : '',
  status: status ?? 'TODO',
  priority: 'NONE',
  startDate: '',
  dueDate: '',
  tagIds: [],
});

/** Painel lateral de criação/edição de tarefa. */
export default function TaskDrawer({
  open,
  task,
  defaultStatus,
  defaultProjectId,
  projects,
  tags,
  onClose,
  onSaved,
  onDeleted,
  onTagsChanged,
}) {
  const toast = useToast();
  const [form, setForm] = useState(emptyForm(defaultProjectId, defaultStatus));
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(task);

  useEffect(() => {
    if (!open) return;
    setForm(
      task
        ? {
            title: task.title,
            description: task.description ?? '',
            projectId: task.projectId ? String(task.projectId) : '',
            status: task.status,
            priority: task.priority,
            startDate: task.startDate ?? '',
            dueDate: task.dueDate ?? '',
            tagIds: task.tags.map((tag) => tag.id),
          }
        : emptyForm(defaultProjectId, defaultStatus)
    );
  }, [open, task, defaultProjectId, defaultStatus]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    if (form.title.trim().length < 2) {
      toast.error('O título deve ter pelo menos 2 caracteres.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      projectId: form.projectId ? Number(form.projectId) : null,
      status: form.status,
      priority: form.priority,
      startDate: form.startDate || null,
      dueDate: form.dueDate || null,
      tagIds: form.tagIds,
    };

    setSaving(true);
    try {
      const saved = task
        ? await taskService.update(task.id, payload)
        : await taskService.create(payload);
      onSaved(saved);
      toast.success(task ? 'Tarefa atualizada.' : 'Tarefa criada.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setSaving(true);
    try {
      await taskService.remove(task.id);
      onDeleted(task);
      toast.info('Tarefa excluída.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar tarefa' : 'Nova tarefa'}
      subtitle={isEditing ? `#${task.id} · criada em ${new Date(task.createdAt).toLocaleDateString('pt-BR')}` : undefined}
      footer={
        <div className="flex items-center justify-between gap-2">
          {isEditing ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="text-xs text-[#8C3A30] underline underline-offset-2 disabled:opacity-50"
            >
              Excluir tarefa
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" form="form-tarefa" loading={saving}>
              Salvar
            </Button>
          </div>
        </div>
      }
    >
      <form id="form-tarefa" onSubmit={handleSave} className="flex flex-col gap-4" noValidate>
        <Input
          label="Título"
          name="title"
          value={form.title}
          onChange={handleChange}
          autoFocus
          required
        />

        <Textarea
          label="Descrição"
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          hint="Texto simples (as quebras de linha são preservadas)."
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Select label="Projeto" name="projectId" value={form.projectId} onChange={handleChange}>
            <option value="">Sem projeto</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>

          <Select label="Status" name="status" value={form.status} onChange={handleChange}>
            {Object.entries(TASK_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>

          <Select label="Prioridade" name="priority" value={form.priority} onChange={handleChange}>
            {Object.entries(TASK_PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Início"
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={handleChange}
            />
            <Input
              label="Vencimento"
              name="dueDate"
              type="date"
              value={form.dueDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <TagPicker
          tags={tags}
          value={form.tagIds}
          onChange={(tagIds) => setForm((current) => ({ ...current, tagIds }))}
          onTagsChanged={onTagsChanged}
        />

        {isEditing ? (
          <ChecklistEditor task={task} onTaskUpdated={onSaved} />
        ) : (
          <p className="rounded-[var(--radius-card)] border border-dashed border-line bg-paper px-3 py-2 text-xs text-ink-soft">
            O checklist fica disponível depois de criar a tarefa.
          </p>
        )}
      </form>
    </Drawer>
  );
}
