import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import { ColorPicker, Textarea } from '../ui/Fields.jsx';

const EMPTY = { name: '', description: '', color: 'sky' };

/** Modal de criação/edição de projeto. */
export default function ProjectForm({ open, project, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm(
      project
        ? { name: project.name, description: project.description ?? '', color: project.color }
        : EMPTY
    );
  }, [open, project]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setError('O nome deve ter pelo menos 2 caracteres.');
      return;
    }
    setError('');
    await onSubmit({ ...form, name: form.name.trim(), description: form.description.trim() || null });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Editar projeto' : 'Novo projeto'}
      description="Projetos agrupam tarefas relacionadas em um quadro Kanban."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="form-projeto" loading={saving}>
            {project ? 'Salvar alterações' : 'Criar projeto'}
          </Button>
        </div>
      }
    >
      <form id="form-projeto" onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Nome"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={error}
          placeholder="Ex.: Faculdade"
          autoFocus
        />
        <Textarea
          label="Descrição"
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
          placeholder="Opcional"
        />
        <ColorPicker value={form.color} onChange={(color) => setForm((c) => ({ ...c, color }))} />
      </form>
    </Modal>
  );
}
