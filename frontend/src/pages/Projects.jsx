import { useEffect, useState } from "react";
import Button from "../components/common/Button.jsx";
import ProjectCard from "../components/projects/ProjectCard.jsx";
import ProjectForm from "../components/projects/ProjectForm.jsx";
import * as service from "../services/projectService.js";
import { Link } from "react-router";

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [archived, setArchived] = useState(false);
  const [editing, setEditing] = useState(null); // null = formulário fechado
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // muda para recarregar a lista

  useEffect(() => {
    let ignore = false;
    service
      .listProjects(archived)
      .then((res) => !ignore && setProjects(res.data))
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [archived, version]);

  async function run(action) {
    setError("");
    try {
      await action();
      setEditing(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const save = (data) =>
    run(() => (editing.id ? service.updateProject(editing.id, data) : service.createProject(data)));

  const remove = (project) => {
    if (window.confirm(`Excluir o projeto "${project.name}"?`)) {
      run(() => service.deleteProject(project.id));
    }
  };

  function toggleArchived() {
    setProjects(null);
    setEditing(null);
    setArchived(!archived);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">{archived ? "Projetos arquivados" : "Projetos"}</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={toggleArchived}>
            {archived ? "Ver ativos" : "Ver arquivados"}
          </Button>
          {!archived && <Button onClick={() => setEditing({})}>Novo projeto</Button>}
        </div>
      </div>

      {error && <p role="alert" className="text-coral-dark">{error}</p>}

      {editing && (
        <ProjectForm key={editing.id || "new"} project={editing} onSave={save} onCancel={() => setEditing(null)} />
      )}

      {!projects && !error && <p>Carregando...</p>}
      {projects?.length === 0 && <p className="text-muted">Nenhum projeto aqui.</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects?.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onEdit={() => setEditing(project)}
            onArchive={() => run(() => service.archiveProject(project.id, !project.isArchived))}
            onDelete={() => remove(project)}
          />
        ))}
      </div>
      <Link to="/projetos/none" className="inline-block underline">Ver tarefas sem projeto</Link>
    </div>
  );
}