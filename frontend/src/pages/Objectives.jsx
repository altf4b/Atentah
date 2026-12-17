import { useEffect, useState } from "react";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import ObjectiveDetails from "../components/objectives/ObjectiveDetails.jsx";
import ObjectiveForm from "../components/objectives/ObjectiveForm.jsx";
import { horizons } from "../components/objectives/objectiveOptions.js";
import * as service from "../services/objectiveService.js";
import { listProjects } from "../services/projectService.js";

export default function Objectives() {
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([service.listObjectives(), listProjects(false), service.listAllTasks()])
      .then(([o, p, t]) => setData({ objectives: o.data, projects: p.data, tasks: t.data }))
      .catch((err) => setError(err.message));
  }, [version]);

  async function run(action) {
    setError("");
    try {
      await action();
      setVersion((v) => v + 1);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function save(values) {
    const ok = await run(() =>
      editing.id ? service.updateObjective(editing.id, values) : service.createObjective(values));
    if (ok) setEditing(null);
  }

  if (!data) return <p>{error || "Carregando..."}</p>;

  // mantém na lista os projetos já associados, mesmo arquivados
  const options = [...data.projects,
    ...(editing?.projects?.filter((p) => !data.projects.some((x) => x.id === p.id)) ?? [])];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Objetivos</h1>
        <Button onClick={() => setEditing({})}>Novo objetivo</Button>
      </div>
      {error && <p role="alert" className="text-coral-dark">{error}</p>}
      {editing && (
        <ObjectiveForm key={editing.id || "new"} objective={editing} projects={options} tasks={data.tasks}
          onSave={save} onCancel={() => setEditing(null)} />
      )}

      {Object.entries(horizons).map(([horizon, label]) => (
        <section key={horizon} className="space-y-3">
          <h2 className="text-2xl">{label}</h2>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {data.objectives.filter((o) => o.horizon === horizon).map((o) => (
              <Card key={o.id} className="space-y-3">
                <h3 className="text-xl break-words">{o.title} {o.isCompleted && "✓"}</h3>
                <p className="text-sm text-muted">{o.description}</p>
                <p className="text-xs text-muted">
                  {o.progressType === "NUMERIC"
                    ? `${o.currentValue} de ${o.targetValue}`
                    : `${o.milestones.filter((m) => m.completed).length} de ${o.milestones.length} marcos`}
                  {` · ${o.progress}%`}
                  {o.deadline && ` · Prazo: ${o.deadline.slice(0, 10).split("-").reverse().join("/")}`}
                </p>
                <progress value={o.progress} max="100" className="h-2 w-full accent-ink" aria-label="Progresso" />
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => setOpenId(openId === o.id ? null : o.id)}>
                    {openId === o.id ? "Fechar" : "Detalhes"}
                  </Button>
                  <Button variant="secondary" onClick={() => setEditing(o)}>Editar</Button>
                  <Button variant="secondary" onClick={() =>
                    window.confirm(`Excluir o objetivo "${o.title}"?`) && run(() => service.deleteObjective(o.id))}>
                    Excluir
                  </Button>
                </div>
                {openId === o.id && <ObjectiveDetails objective={o} run={run} />}
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}