import { useEffect, useState } from 'react';
import Modal, { ConfirmDialog } from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import { Checkbox, ColorPicker, Select, Textarea } from '../ui/Fields.jsx';
import TagPicker from '../tags/TagPicker.jsx';
import { RECURRENCE_LABELS, WEEKDAYS } from '../../utils/constants.js';
import { eventService } from '../../services/eventService.js';
import { useToast } from '../../contexts/ToastContext.jsx';

const emptyEvent = (defaults = {}) => ({
  title: '',
  description: '',
  projectId: defaults.projectId ? String(defaults.projectId) : '',
  allDay: Boolean(defaults.allDay),
  startAt: defaults.startAt ?? '',
  endAt: defaults.endAt ?? '',
  color: 'sky',
  recurrenceType: 'NONE',
  recurrenceDays: [],
  recurrenceUntil: '',
  tagIds: [],
});

/** Converte o evento da API para os campos do formulário. */
function fromEvent(event) {
  const slice = event.allDay ? 10 : 16;
  return {
    title: event.title,
    description: event.description ?? '',
    projectId: event.projectId ? String(event.projectId) : '',
    allDay: event.allDay,
    startAt: event.startAt?.slice(0, slice) ?? '',
    endAt: event.endAt?.slice(0, slice) ?? '',
    color: event.color,
    recurrenceType: event.recurrenceType,
    recurrenceDays: event.recurrenceDays ?? [],
    recurrenceUntil: event.recurrenceUntil ?? '',
    tagIds: event.tags.map((tag) => tag.id),
  };
}

/** Modal de criação/edição de evento do calendário. */
export default function EventModal({
  open,
  event,
  defaults,
  projects,
  tags,
  onClose,
  onSaved,
  onDeleted,
  onTagsChanged,
}) {
  const toast = useToast();
  const [form, setForm] = useState(emptyEvent());
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(event ? fromEvent(event) : emptyEvent(defaults));
  }, [open, event, defaults]);

  function handleChange(event_) {
    const { name, value, type, checked } = event_.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  function toggleWeekday(value) {
    setForm((current) => {
      const days = new Set(current.recurrenceDays);
      if (days.has(value)) days.delete(value);
      else days.add(value);
      return { ...current, recurrenceDays: [...days].sort() };
    });
  }

  function buildPayload() {
    return {
      title: form.title.trim(),
      description: form.description.trim() || null,
      projectId: form.projectId ? Number(form.projectId) : null,
      allDay: form.allDay,
      // Datas de dia inteiro seguem como DATA pura + 00:00 / 23:59 (fim inclusivo)
      startAt: form.allDay ? `${form.startAt}T00:00` : form.startAt,
      endAt: form.allDay ? `${form.endAt || form.startAt}T23:59` : form.endAt,
      color: form.color,
      recurrenceType: form.recurrenceType,
      recurrenceDays: form.recurrenceType === 'WEEKLY' ? form.recurrenceDays : [],
      recurrenceUntil: form.recurrenceUntil || null,
      tagIds: form.tagIds,
    };
  }

  async function handleSave(event_) {
    event_.preventDefault();

    if (form.title.trim().length < 2) return toast.error('Informe um título para o evento.');
    if (!form.startAt || !form.endAt) return toast.error('Informe o início e o término.');

    setSaving(true);
    try {
      const payload = buildPayload();
      const saved = event
        ? await eventService.update(event.id, payload)
        : await eventService.create(payload);
      toast.success(event ? 'Evento atualizado.' : 'Evento criado.');
      onSaved(saved);
    } catch (apiError) {
      toast.error(apiError.firstFieldMessage ?? apiError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setSaving(true);
    try {
      await eventService.remove(event.id);
      toast.info('Evento excluído.');
      setConfirmDelete(false);
      onDeleted(event);
    } catch (apiError) {
      toast.error(apiError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        wide
        title={event ? 'Editar evento' : 'Novo evento'}
        description={
          event?.recurrenceType && event.recurrenceType !== 'NONE'
            ? 'Este evento faz parte de uma série: alterações valem para todas as ocorrências.'
            : undefined
        }
        footer={
          <div className="flex items-center justify-between gap-2">
            {event ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs text-[#8C3A30] underline underline-offset-2"
              >
                {event.recurrenceType !== 'NONE' ? 'Excluir evento (série inteira)' : 'Excluir evento'}
              </button>
            ) : (
              <span />
            )}

            <div className="flex gap-2">
              <Button variant="secondary" onClick={onClose} disabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" form="form-evento" loading={saving}>
                Salvar
              </Button>
            </div>
          </div>
        }
      >
        <form id="form-evento" onSubmit={handleSave} className="flex flex-col gap-4" noValidate>
          <Input label="Título" name="title" value={form.title} onChange={handleChange} autoFocus required />

          <Textarea
            label="Descrição"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
          />

          <Checkbox label="Dia inteiro" name="allDay" checked={form.allDay} onChange={handleChange} />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={form.allDay ? 'Primeiro dia' : 'Início'}
              name="startAt"
              type={form.allDay ? 'date' : 'datetime-local'}
              value={form.startAt}
              onChange={handleChange}
              required
            />
            <Input
              label={form.allDay ? 'Último dia' : 'Término'}
              name="endAt"
              type={form.allDay ? 'date' : 'datetime-local'}
              value={form.endAt}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Projeto" name="projectId" value={form.projectId} onChange={handleChange}>
              <option value="">Sem projeto</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </Select>

            <Select
              label="Recorrência"
              name="recurrenceType"
              value={form.recurrenceType}
              onChange={handleChange}
            >
              {Object.entries(RECURRENCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          {form.recurrenceType === 'WEEKLY' && (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Dias da semana</span>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((day) => {
                  const active = form.recurrenceDays.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleWeekday(day.value)}
                      aria-pressed={active}
                      className={[
                        'rounded-full border px-2.5 py-1 text-xs',
                        active
                          ? 'border-ink bg-ink text-ink-inverse'
                          : 'border-line bg-card text-ink-soft hover:text-ink',
                      ].join(' ')}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {form.recurrenceType !== 'NONE' && (
            <Input
              label="Repetir até (opcional)"
              name="recurrenceUntil"
              type="date"
              value={form.recurrenceUntil}
              onChange={handleChange}
              hint="Sem data final, a série continua indefinidamente."
            />
          )}

          <ColorPicker value={form.color} onChange={(color) => setForm((c) => ({ ...c, color }))} />

          <TagPicker
            tags={tags}
            value={form.tagIds}
            onChange={(tagIds) => setForm((current) => ({ ...current, tagIds }))}
            onTagsChanged={onTagsChanged}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Excluir evento"
        message={
          event?.recurrenceType && event.recurrenceType !== 'NONE'
            ? 'Este evento é recorrente. A exclusão remove a série inteira, não apenas esta ocorrência.'
            : 'Tem certeza que deseja excluir este evento?'
        }
        confirmLabel="Excluir"
        loading={saving}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
