import { useEffect, useState } from "react";
import { useParams } from "react-router";
import Button from "../components/common/Button.jsx";
import TaskCard from "../components/tasks/TaskCard.jsx";
import TaskDrawer from "../components/tasks/TaskDrawer.jsx";
import { statuses } from "../components/tasks/taskOptions.js";
import * as projectService from "../services/projectService.js";
import * as tagService from "../services/tagService.js";
import * as taskService from "../services/taskService.js";

export default function ProjectDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null);
  const [tagFilter, setTagFilter] = useState("");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    Promise.all([
      id === "none" ? { data: { name: "Tarefas sem projeto" } } : projectService.getProject(id),
      taskService.listTasks(id),
      projectService.listProjects(false),
      tagService.listTags(),
    ])
      .then(([project, tasks, projects, tags]) => {
        if (ignore) return;
        const options = [...projects.data];
        if (project.data.id && !options.some((p) => p.id === project.data.id)) options.push(project.data);
        setData({ project: project.data, tasks: tasks.data, projects: options, tags: tags.data });
      })
      .catch((err) => !ignore && setError(err.message));
    return () => { ignore = true; };
  }, [id, version]);

  const reload = () => setVersion((v) => v + 1);

  async function run(action) {
    setError("");
    try {
      await action();
      setEditing(null);
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!data) return <p>{error || "Carregando..."}</p>;

  // ignora o filtro se a tag escolhida foi excluída
  const filter = data.tags.some((t) => t.id === Number(tagFilter)) ? Number(tagFilter) : null;
  const visible = data.tasks.filter((t) => !filter || t.tags.some((tag) => tag.id === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">{data.project.name}</h1>
          <p className="text-muted">{data.project.description}</p>
        </div>
        <div className="flex gap-2">
          <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}
            aria-label="Filtrar por tag" className="rounded-lg border border-line bg-card px-2 text-sm">
            <option value="">Todas as tags</option>
            {data.tags.map((tag) => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
          </select>
          <Button onClick={() => setEditing({ projectId: data.project.id ?? null })}>Nova tarefa</Button>
        </div>
      </div>

      {error && !editing && <p role="alert" className="text-coral-dark">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Object.entries(statuses).map(([status, label]) => (
          <section
            key={status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const taskId = Number(e.dataTransfer.getData("text/plain"));
              const task = data.tasks.find((t) => t.id === taskId);
              if (task && task.status !== status) run(() => taskService.moveTask(taskId, status));
            }}
            className="min-h-40 space-y-3 rounded-xl border border-line p-3"
          >
            <h2 className="text-lg">{label}</h2>
            {visible.filter((t) => t.status === status).map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onOpen={() => { setError(""); setEditing(task); }}
                onMove={(next) => run(() => taskService.moveTask(task.id, next))}
              />
            ))}
          </section>
        ))}
      </div>

      {editing && (
        <TaskDrawer
          task={editing}
          projects={data.projects}
          tags={data.tags}
          error={error}
          onReload={reload}
          onClose={() => { setEditing(null); setError(""); }}
          onSave={(values) =>
            run(() => editing.id ? taskService.updateTask(editing.id, values) : taskService.createTask(values))}
          onDelete={() => window.confirm("Excluir esta tarefa?") && run(() => taskService.deleteTask(editing.id))}
        />
      )}
    </div>
  );
}