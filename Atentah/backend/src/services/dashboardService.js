import { prisma } from '../config/prisma.js';
import {
  addDays,
  formatDateOnly,
  parseDateOnly,
  startOfDay,
  toLocalDateTimeString,
  todayDateOnly,
} from '../utils/date.js';

const OPEN_STATUSES = ['BACKLOG', 'TODO', 'IN_PROGRESS'];

/**
 * Indicadores da página inicial.
 * Tudo é calculado a partir dos registros reais do usuário — nada fixo.
 */
export async function getSummary(userId) {
  const today = parseDateOnly(todayDateOnly());
  const now = new Date();

  const [grouped, projectsTotal, projectsActive, overdueCount, upcomingTasks, upcomingEvents] =
    await Promise.all([
      prisma.task.groupBy({ by: ['status'], where: { userId }, _count: { _all: true } }),
      prisma.project.count({ where: { userId } }),
      prisma.project.count({ where: { userId, isArchived: false } }),
      prisma.task.count({
        where: { userId, status: { not: 'DONE' }, dueDate: { lt: today } },
      }),
      prisma.task.findMany({
        where: { userId, status: { not: 'DONE' }, dueDate: { gte: today } },
        include: { project: { select: { id: true, name: true, color: true } } },
        orderBy: { dueDate: 'asc' },
        take: 5,
      }),
      prisma.event.findMany({
        where: { userId, endAt: { gte: now } },
        include: { project: { select: { id: true, name: true, color: true } } },
        orderBy: { startAt: 'asc' },
        take: 5,
      }),
    ]);

  const byStatus = grouped.reduce((acc, item) => {
    acc[item.status] = item._count._all;
    return acc;
  }, {});

  const total = grouped.reduce((sum, item) => sum + item._count._all, 0);
  const completed = byStatus.DONE ?? 0;

  return {
    tasks: {
      total,
      byStatus: {
        BACKLOG: byStatus.BACKLOG ?? 0,
        TODO: byStatus.TODO ?? 0,
        IN_PROGRESS: byStatus.IN_PROGRESS ?? 0,
        DONE: completed,
      },
      completed,
      pending: total - completed,
      inProgress: byStatus.IN_PROGRESS ?? 0,
      open: OPEN_STATUSES.reduce((sum, status) => sum + (byStatus[status] ?? 0), 0),
      overdue: overdueCount,
      completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    },
    projects: { total: projectsTotal, active: projectsActive },
    upcomingTasks: upcomingTasks.map((task) => ({
      id: task.id,
      title: task.title,
      dueDate: formatDateOnly(task.dueDate),
      priority: task.priority,
      status: task.status,
      projectId: task.projectId,
      project: task.project,
    })),
    upcomingEvents: upcomingEvents.map((event) => ({
      id: event.id,
      title: event.title,
      startAt: toLocalDateTimeString(event.startAt),
      allDay: event.allDay,
      color: event.color,
      project: event.project,
    })),
  };
}

/**
 * Série diária para o mapa de calor.
 * Hoje considera apenas tarefas concluídas (completedAt).
 * Quando o módulo de Rotinas entrar, os registros de rotina serão somados aqui.
 */
export async function getActivity(userId, days = 365) {
  const total = Math.min(Math.max(Number(days) || 365, 7), 370);
  const from = startOfDay(addDays(new Date(), -(total - 1)));

  const tasks = await prisma.task.findMany({
    where: { userId, completedAt: { gte: from } },
    select: { completedAt: true },
  });

  const counts = new Map();
  for (const task of tasks) {
    // Usa a data LOCAL da conclusão (o backend roda em America/Sao_Paulo)
    const key = toLocalDateTimeString(task.completedAt).slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const series = [];
  for (let index = 0; index < total; index += 1) {
    const date = formatDateOnly(addDays(from, index));
    series.push({ date, count: counts.get(date) ?? 0 });
  }

  return { days: total, activity: series, totalCompleted: tasks.length };
}

/** Resumo de um dia específico (painel lateral do Dashboard). */
export async function getDay(userId, dateString) {
  const date = dateString && /^\d{4}-\d{2}-\d{2}$/.test(dateString) ? dateString : todayDateOnly();
  const dayStart = new Date(`${date}T00:00:00`);
  const dayEnd = new Date(`${date}T23:59:59.999`);

  const [tasks, events] = await Promise.all([
    prisma.task.findMany({
      where: { userId, dueDate: parseDateOnly(date) },
      include: { project: { select: { id: true, name: true, color: true } } },
    }),
    prisma.event.findMany({
      where: { userId, startAt: { lte: dayEnd }, endAt: { gte: dayStart } },
      include: { project: { select: { id: true, name: true, color: true } } },
      orderBy: { startAt: 'asc' },
    }),
  ]);

  // Tarefas não têm horário: ficam separadas da linha do tempo
  const tasksWithoutTime = tasks.map((task) => ({
    id: task.id,
    title: task.title,
    status: task.status,
    priority: task.priority,
    projectId: task.projectId,
    project: task.project,
  }));

  const timeline = events.map((event) => ({
    id: event.id,
    title: event.title,
    allDay: event.allDay,
    startAt: toLocalDateTimeString(event.startAt),
    endAt: toLocalDateTimeString(event.endAt),
    color: event.color,
    project: event.project,
  }));

  return {
    date,
    tasksWithoutTime,
    timeline,
    totals: { tasks: tasksWithoutTime.length, events: timeline.length },
  };
}
