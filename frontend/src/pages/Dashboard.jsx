import { useEffect, useState } from "react";
import { Link } from "react-router";
import Card from "../components/common/Card.jsx";
import Heatmap from "../components/dashboard/Heatmap.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { getDashboard } from "../services/dashboardService.js";

const format = (date) => date.slice(0, 10).split("-").reverse().join("/");

function List({ title, items, empty }) {
  return (
    <Card>
      <h2 className="mb-2 text-xl">{title}</h2>
      {items.length === 0 && <p className="text-sm text-muted">{empty}</p>}
      <ul className="space-y-1 text-sm">{items}</ul>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboard().then(setData).catch((err) => setError(err.message));
  }, []);

  if (!data) return <p>{error || "Carregando..."}</p>;
  const { summary, activity, today } = data;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Olá, {user.name}!</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        {[["Tarefas pendentes", summary.pending], ["Tarefas concluídas", summary.done],
          ["Projetos ativos", summary.projects.length]].map(([label, value]) => (
          <Card key={label}>
            <p className="text-sm text-muted">{label}</p>
            <p className="font-heading text-3xl">{value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-3 text-xl">Constância</h2>
        <Heatmap days={activity} />
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <List title="Tarefas de hoje e atrasadas" empty="Nada pendente para hoje."
          items={today.tasks.map((t) => (
            <li key={t.id}>
              <Link to={`/projetos/${t.projectId ?? "none"}`} className="underline">{t.title}</Link>
              <span className="text-muted"> · {format(t.dueDate)}</span>
            </li>
          ))} />
        <List title="Agenda de hoje" empty="Sem compromissos hoje."
          items={today.agenda.map((e) => <li key={e.id}>{e.title}</li>)} />
        <List title="Próximos 7 dias" empty="Nada agendado."
          items={today.upcoming.map((e) => <li key={e.id}>{format(e.date)} · {e.title}</li>)} />
        <List title="Projetos" empty="Nenhum projeto ativo."
          items={summary.projects.map((p) => (
            <li key={p.id}>
              <Link to={`/projetos/${p.id}`} className="underline">{p.name}</Link>
              <span className="text-muted"> · {p.doneCount}/{p.taskCount} concluídas</span>
            </li>
          ))} />
      </div>
      <Link to="/calendario" className="inline-block underline">Abrir calendário</Link>
    </div>
  );
}