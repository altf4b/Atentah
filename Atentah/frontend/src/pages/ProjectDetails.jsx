import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import KanbanBoard from '../components/projects/KanbanBoard.jsx';
import ProjectForm from '../components/projects/ProjectForm.jsx';
import TaskDrawer from '../components/tasks/TaskDrawer.jsx';
import TagManagerModal from '../components/tags/TagManagerModal.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { ProgressBar } from '../components/ui/Display.jsx';
import { Select } from '../components/ui/Fields.jsx';
import { TASK_PRIORITY_LABELS } from '../utils/constants.js';
import { projectService } from '../services/projectService.js';
import { taskService } from '../services/taskService.js';
import { tagService } from '../services/tagService.js';
import { useToast } from '../contexts/ToastContext.jsx';

const NO_PROJECT = 'sem-projeto';

export default function ProjectDetails() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const isUnassigned = id === NO_PROJECT;
  const projectId = isUnassigned ? null : Number(id);

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('');

  const [drawer, setDrawer] = useState({ open: false, task: null, status: 'TODO' });
  const [formOpen, setFormOpen] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);

  const loadTags = useCallback(async () => {
    try {
      setTags(await tagService.list());
    } catch {
      /* etiquetas não bloqueiam a tela */
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tasksData, projectsData] = await Promise.all([
        taskService.list({ projectId: isUnassigned ? 'none' : projectId }),
        projectService.list(),
      ]);
      setTasks(tasksData);
      setProjects(projectsData);
      if (!isUnassigned) setProject(await projectService.get(projectId));
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }, [isUnassigned, projectId]);

  useEffect(() => {
    load();
    loadTags();
  }, [load, loadTags]);

  // Abre automaticamente a tarefa quando a URL traz ?tarefa=<id> (vindo do calendário)
  useEffect(() => {
    const taskId = searchParams.get('tarefa');
    if (!taskId || tasks.length === 0) return;

    const found = tasks.find((task) => task.id === Number(taskId));
    if (found) {
      setDrawer({ open: true, task: found, status: found.status });
      searchParams.delete('tarefa');
      setSearchParams(searchParams, { replace: true });
    }
  }, [tasks, searchParams, setSearchParams]);

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        !search || task.title.toLowerCase().includes(search.trim().toLowerCase());
      const matchesPriority = !priority || task.priority === priority;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priority]);

  const progress = useMemo(() => {
    if (project) return project.progress;
    if (tasks.length === 0) return 0;
    return Math.round((tasks.filter((task) => task.status === 'DONE').length / tasks.length) * 100);
  }, [project, tasks]);

  async function handleMove(taskId, status) {
    const previous = tasks;
    // Atualização otimista: a coluna muda na hora e volta se a API recusar
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status } : task))
    );

    try {
      const updated = await taskService.updateStatus(taskId, status);
      setTasks((current) => current.map((task) => (task.id === taskId ? updated : task)));
    } catch (apiError) {
      setTasks(previous);
      toast.error(apiError.message);
    }
  }

  function handleSaved(saved) {
    setTasks((current) => {
      const exists = current.some((task) => task.id === saved.id);
      return exists ? current.map((task) => (task.id === saved.id ? saved : task)) : [...current, saved];
    });
    if (!isUnassigned) {
      projectService.get(projectId).then(setProject).catch(() => {});
    }
  }

  function handleDeleted(deleted) {
    setTasks((current) => current.filter((task) => task.id !== deleted.id));
    setDrawer({ open: false, task: null, status: 'TODO' });
    if (!isUnassigned) {
      projectService.get(projectId).then(setProject).catch(() => {});
    }
  }

  async function handleUpdateProject(payload) {
    setSavingProject(true);
    try {
      const updated = await projectService.update(projectId, payload);
      setProject(updated);
      toast.success('Projeto atualizado.');
      setFormOpen(false);
    } catch (apiError) {
      toast.error(apiError.message);
    } finally {
      setSavingProject(false);
    }
  }

  if (loading) return <Spinner label="Carregando quadro…" />;

  if (error) {
    return (
      <div className="rounded-[var(--radius-card)] border border-[#E9A79F] bg-[#FDF3F2] px-4 py-3 text-sm text-[#8C3A30]">
        {error}{' '}
        <button type="button" onClick={load} className="underline underline-offset-2">
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <nav className="text-xs text-ink-soft">
        <Link to="/projetos" className="hover:text-ink">
          Projetos
        </Link>{' '}
        / <span className="text-ink">{isUnassigned ? 'Sem projeto' : project?.name}</span>
      </nav>

      <header className="space-y-3 rounded-[var(--radius-card)] border border-line bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl text-ink">
              {isUnassigned ? 'Tarefas sem projeto' : project?.name}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-soft">
              {isUnassigned
                ? 'Tarefas rápidas que não pertencem a nenhum projeto.'
                : project?.description || 'Sem descrição.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setTagsOpen(true)}>
              Etiquetas
            </Button>
            {!isUnassigned && (
              <Button variant="secondary" size="sm" onClick={() => setFormOpen(true)}>
                Editar projeto
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setDrawer({ open: true, task: null, status: 'TODO' })}
            >
              + Nova tarefa
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ProgressBar value={progress} color={project?.color ?? 'sky'} className="max-w-sm" />
          <span className="text-xs text-ink-soft">
            {progress}% · {tasks.length} tarefa(s)
          </span>
        </div>

        <div className="flex flex-wrap items-end gap-3 border-t border-line pt-3">
          <div className="w-full max-w-xs">
            <Input
              label="Buscar tarefa"
              placeholder="Filtrar por título…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="w-44">
            <Select
              label="Prioridade"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
            >
              <option value="">Todas</option>
              {Object.entries(TASK_PRIORITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </header>

      <KanbanBoard
        tasks={visibleTasks}
        onMove={handleMove}
        onOpenTask={(task) => setDrawer({ open: true, task, status: task.status })}
        onCreateTask={(status) => setDrawer({ open: true, task: null, status })}
      />

      <TaskDrawer
        open={drawer.open}
        task={drawer.task}
        defaultStatus={drawer.status}
        defaultProjectId={isUnassigned ? null : projectId}
        projects={projects}
        tags={tags}
        onClose={() => setDrawer({ open: false, task: null, status: 'TODO' })}
        onSaved={handleSaved}
        onDeleted={handleDeleted}
        onTagsChanged={loadTags}
      />

      {!isUnassigned && (
        <ProjectForm
          open={formOpen}
          project={project}
          saving={savingProject}
          onClose={() => setFormOpen(false)}
          onSubmit={handleUpdateProject}
        />
      )}

      <TagManagerModal
        open={tagsOpen}
        tags={tags}
        onChanged={loadTags}
        onClose={() => setTagsOpen(false)}
      />
    </div>
  );
}
