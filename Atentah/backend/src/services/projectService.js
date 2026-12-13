import { prisma } from '../config/prisma.js';
import { notFound } from '../utils/AppError.js';
import { requireProjectOwner } from '../utils/access.js';

/** Conta tarefas por status e calcula o progresso (concluídas / total). */
function withProgress(project) {
  const tasks = project.tasks ?? [];
  const total = tasks.length;
  const done = tasks.filter((task) => task.status === 'DONE').length;

  const byStatus = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] ?? 0) + 1;
    return acc;
  }, {});

  // Remove a lista crua para não trafegar dados desnecessários
  const { tasks: _ignored, ...rest } = project;

  return {
    ...rest,
    taskCount: total,
    byStatus: {
      BACKLOG: byStatus.BACKLOG ?? 0,
      TODO: byStatus.TODO ?? 0,
      IN_PROGRESS: byStatus.IN_PROGRESS ?? 0,
      DONE: byStatus.DONE ?? 0,
    },
    progress: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export async function listProjects(userId, { includeArchived = false } = {}) {
  const projects = await prisma.project.findMany({
    where: { userId, ...(includeArchived ? {} : { isArchived: false }) },
    include: { tasks: { select: { status: true } } },
    orderBy: [{ isArchived: 'asc' }, { name: 'asc' }],
  });

  return projects.map(withProgress);
}

export async function getProject(userId, projectId) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
    include: { tasks: { select: { status: true } } },
  });
  if (!project) throw notFound('Projeto não encontrado.');
  return withProgress(project);
}

export async function createProject(userId, data) {
  const project = await prisma.project.create({
    data: {
      userId,
      name: data.name,
      description: data.description ?? null,
      color: data.color,
      icon: data.icon ?? null,
    },
    include: { tasks: { select: { status: true } } },
  });
  return withProgress(project);
}

export async function updateProject(userId, projectId, data) {
  await requireProjectOwner(userId, projectId);

  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      name: data.name,
      description: data.description ?? null,
      color: data.color,
      icon: data.icon ?? null,
    },
    include: { tasks: { select: { status: true } } },
  });
  return withProgress(project);
}

export async function toggleArchive(userId, projectId) {
  const current = await prisma.project.findFirst({
    where: { id: projectId, userId },
    select: { isArchived: true, tasks: { select: { status: true } } },
  });
  if (!current) throw notFound('Projeto não encontrado.');

  return prisma.project
    .update({
      where: { id: projectId },
      data: { isArchived: !current.isArchived },
      include: { tasks: { select: { status: true } } },
    })
    .then(withProgress);
}

/**
 * Exclui o projeto. As tarefas NÃO são apagadas: o schema usa
 * onDelete: SetNull em Task.projectId, então elas passam a "sem projeto".
 */
export async function deleteProject(userId, projectId) {
  const result = await prisma.project.deleteMany({ where: { id: projectId, userId } });
  if (result.count === 0) throw notFound('Projeto não encontrado.');
}
