import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import ProjectCard from '../components/projects/ProjectCard.jsx';
import ProjectForm from '../components/projects/ProjectForm.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { EmptyState } from '../components/ui/Display.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import { Checkbox } from '../components/ui/Fields.jsx';
import { projectService } from '../services/projectService.js';
import { useToast } from '../contexts/ToastContext.jsx';

export default function Projects() {
  const toast = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectService.list(includeArchived ? { includeArchived: 'true' } : {});
      setProjects(data);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }, [includeArchived]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(payload) {
    setSaving(true);
    try {
      if (editing) {
        await projectService.update(editing.id, payload);
        toast.success('Projeto atualizado.');
      } else {
        await projectService.create(payload);
        toast.success('Projeto criado.');
      }
      setFormOpen(false);
      setEditing(null);
      await load();
    } catch (apiError) {
      toast.error(apiError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(project) {
    try {
      await projectService.toggleArchive(project.id);
      toast.info(project.isArchived ? 'Projeto restaurado.' : 'Projeto arquivado.');
      await load();
    } catch (apiError) {
      toast.error(apiError.message);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await projectService.remove(toDelete.id);
      toast.info('Projeto excluído. As tarefas dele continuam em "Sem projeto".');
      setToDelete(null);
      await load();
    } catch (apiError) {
      toast.error(apiError.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-ink">Projetos</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Agrupe tarefas relacionadas e acompanhe o progresso de cada frente de trabalho.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Checkbox
            label="Mostrar arquivados"
            checked={includeArchived}
            onChange={(event) => setIncludeArchived(event.target.checked)}
          />
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            + Novo projeto
          </Button>
        </div>
      </header>

      {loading && <Spinner label="Carregando projetos…" />}

      {!loading && error && (
        <div className="rounded-[var(--radius-card)] border border-[#E9A79F] bg-[#FDF3F2] px-4 py-3 text-sm text-[#8C3A30]">
          {error}{' '}
          <button type="button" onClick={load} className="underline underline-offset-2">
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <Link
            to="/projetos/sem-projeto"
            className="flex items-center justify-between rounded-[var(--radius-card)] border border-dashed border-line bg-card px-5 py-3 transition-colors hover:border-ink-soft/40"
          >
            <span className="text-sm text-ink">
              Tarefas sem projeto
              <span className="ml-2 text-xs text-ink-soft">tarefas rápidas que não pertencem a um projeto</span>
            </span>
            <span className="text-sm text-ink-soft">abrir quadro →</span>
          </Link>

          {projects.length === 0 ? (
            <EmptyState
              title="Nenhum projeto por aqui"
              description="Crie o primeiro projeto para organizar suas tarefas em um quadro Kanban."
              action={
                <Button
                  className="mt-2"
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                >
                  + Novo projeto
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onEdit={(item) => {
                    setEditing(item);
                    setFormOpen(true);
                  }}
                  onArchive={handleArchive}
                  onDelete={(item) => setToDelete(item)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ProjectForm
        open={formOpen}
        project={editing}
        saving={saving}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Excluir projeto"
        message={`Tem certeza que deseja excluir "${toDelete?.name}"? As tarefas NÃO serão apagadas — elas passam para "Sem projeto".`}
        confirmLabel="Excluir projeto"
        loading={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
