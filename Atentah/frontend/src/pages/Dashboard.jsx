import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Heatmap from '../components/dashboard/Heatmap.jsx';
import DailySummaryPanel from '../components/dashboard/DailySummaryPanel.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { ColorDot, StatCard } from '../components/ui/Display.jsx';
import { Badge } from '../components/ui/Display.jsx';
import { TASK_PRIORITY_COLORS } from '../utils/constants.js';
import { formatDateBR, formatShortDate, formatTimeBR, todayISO } from '../utils/format.js';
import { dashboardService } from '../services/dashboardService.js';
import { projectService } from '../services/projectService.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();

  const [summary, setSummary] = useState(null);
  const [activity, setActivity] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [dayDate, setDayDate] = useState(todayISO());
  const [dayData, setDayData] = useState(null);
  const [dayLoading, setDayLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryData, activityData, projectsData] = await Promise.all([
        dashboardService.summary(),
        dashboardService.activity(365),
        projectService.list(),
      ]);
      setSummary(summaryData);
      setActivity(activityData.activity);
      setProjects(projectsData);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let active = true;
    setDayLoading(true);

    dashboardService
      .day(dayDate)
      .then((data) => active && setDayData(data))
      .catch(() => active && setDayData(null))
      .finally(() => active && setDayLoading(false));

    return () => {
      active = false;
    };
  }, [dayDate]);

  if (loading) return <Spinner label="Carregando seu painel…" />;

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

  const tasks = summary?.tasks ?? {};
  const onlyEmpty =
    (tasks.total ?? 0) === 0 && (summary?.projects?.total ?? 0) === 0 && (summary?.upcomingEvents?.length ?? 0) === 0;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-ink-soft">
            {new Intl.DateTimeFormat('pt-BR', {
              weekday: 'long',
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            }).format(new Date())}
          </p>
          <h1 className="mt-1 font-display text-3xl text-ink">
            Olá, {user?.name?.split(' ')[0] ?? 'visitante'}.
          </h1>
        </div>

        <div className="flex gap-2">
          <Link
            to="/projetos"
            className="rounded-[var(--radius-button)] border border-line bg-card px-3 py-2 text-sm text-ink hover:bg-black/5"
          >
            Ver projetos
          </Link>
          <Link
            to="/calendario"
            className="rounded-[var(--radius-button)] bg-ink px-3 py-2 text-sm font-medium text-ink-inverse"
          >
            Abrir calendário
          </Link>
        </div>
      </header>

      {onlyEmpty ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-card px-6 py-10 text-center">
          <p className="font-display text-lg text-ink">Seu painel ainda está vazio</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
            Crie um projeto e algumas tarefas para ver os indicadores, o mapa de consistência e os
            próximos prazos aparecerem aqui.
          </p>
          <Link
            to="/projetos"
            className="mt-4 inline-block rounded-[var(--radius-button)] bg-ink px-4 py-2 text-sm font-medium text-ink-inverse"
          >
            Criar primeiro projeto
          </Link>
        </div>
      ) : (
        <>
          {/* Indicadores */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Projetos ativos"
              value={summary.projects.active}
              hint={`${summary.projects.total} no total`}
              accent="sky"
            />
            <StatCard
              label="Tarefas em aberto"
              value={tasks.open}
              hint={`${tasks.inProgress} em andamento`}
              accent="amber"
            />
            <StatCard
              label="Concluídas"
              value={tasks.completed}
              hint={`${tasks.completionRate}% de conclusão`}
              accent="leaf"
            />
            <StatCard
              label="Atrasadas"
              value={tasks.overdue}
              hint={tasks.overdue === 0 ? 'nada vencido' : 'precisam de atenção'}
              accent={tasks.overdue > 0 ? 'coral' : 'gray'}
            />
          </div>

          <Heatmap activity={activity} days={365} />

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Próximos prazos */}
            <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
              <h2 className="font-display text-lg text-ink">Próximos prazos</h2>
              {summary.upcomingTasks.length === 0 ? (
                <p className="mt-2 text-sm text-ink-soft">Nenhuma tarefa com prazo futuro.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {summary.upcomingTasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-2 py-2">
                      <ColorDot
                        color={TASK_PRIORITY_COLORS[task.priority] ?? 'gray'}
                      />
                      <span className="min-w-0 flex-1 truncate text-sm text-ink">{task.title}</span>
                      <span className="shrink-0 text-xs text-ink-soft">{formatShortDate(task.dueDate)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Próximos eventos */}
            <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
              <h2 className="font-display text-lg text-ink">Próximos eventos</h2>
              {summary.upcomingEvents.length === 0 ? (
                <p className="mt-2 text-sm text-ink-soft">Nenhum evento agendado.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {summary.upcomingEvents.map((event) => (
                    <li key={event.id} className="flex items-center gap-2 py-2">
                      <ColorDot color={event.color} />
                      <span className="min-w-0 flex-1 truncate text-sm text-ink">{event.title}</span>
                      <span className="shrink-0 text-xs text-ink-soft">
                        {formatDateBR(event.startAt.slice(0, 10))}
                        {!event.allDay && ` · ${formatTimeBR(event.startAt)}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Projetos */}
          <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg text-ink">Projetos</h2>
              <Link to="/projetos" className="text-xs text-ink-soft underline underline-offset-2 hover:text-ink">
                ver todos
              </Link>
            </div>

            {projects.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">Nenhum projeto criado.</p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {projects.slice(0, 4).map((project) => (
                  <li key={project.id}>
                    <Link
                      to={`/projetos/${project.id}`}
                      className="flex items-center justify-between gap-3 rounded-[var(--radius-button)] border border-line bg-paper px-3 py-2 hover:border-ink-soft/40"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <ColorDot color={project.color} />
                        <span className="truncate text-sm text-ink">{project.name}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <Badge color={project.color}>{project.progress}%</Badge>
                        <span className="text-xs text-ink-soft">{project.taskCount} tarefa(s)</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <DailySummaryPanel
            date={dayDate}
            onDateChange={setDayDate}
            data={dayData}
            loading={dayLoading}
          />
        </>
      )}
    </div>
  );
}
