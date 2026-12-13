import { prisma } from '../config/prisma.js';
import { AppError, badRequest, notFound } from '../utils/AppError.js';
import { requireProjectOwner, requireTagsOwner, requireTaskOwner } from '../utils/access.js';
import { formatDateOnly, parseDateOnly } from '../utils/date.js';

const TASK_INCLUDE = {
  project: { select: { id: true, name: true, color: true } },
  tags: { include: { tag: { select: { id: true, name: true, color: true } } } },
  checklist: { orderBy: { orderIndex: 'asc' } },
};

/** Converte o modelo do Prisma no formato que a interface consome. */
export function toTaskDTO(task) {
  const checklist = (task.checklist ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    completed: item.completed,
    orderIndex: item.orderIndex,
  }));

  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    startDate: formatDateOnly(task.startDate),
    dueDate: formatDateOnly(task.dueDate),
    completedAt: task.completedAt ? task.completedAt.toISOString() : null,
    orderIndex: task.orderIndex,
    projectId: task.projectId,
    project: task.project ?? null,
    tags: (task.tags ?? []).map((taskTag) => taskTag.tag),
    checklist,
    checklistProgress: {
      done: checklist.filter((item) => item.completed).length,
      total: checklist.length,
    },
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

/** Próxima posição no fim da coluna do Kanban. */
async function nextOrderIndex(userId, projectId, status) {
  const aggregate = await prisma.task.aggregate({
    where: { userId, projectId: projectId ?? null, status },
    _max: { orderIndex: true },
  });
  return (aggregate._max.orderIndex ?? 0) + 1;
}

/** Renumera uma coluna (1, 2, 3...) depois de uma reordenação manual. */
async function renumberColumn(userId, projectId, status) {
  const tasks = await prisma.task.findMany({
    where: { userId, projectId: projectId ?? null, status },
    orderBy: [{ orderIndex: 'asc' }, { createdAt: 'asc' }],
    select: { id: true },
  });

  await prisma.$transaction(
    tasks.map((task, index) =>
      prisma.task.update({ where: { id: task.id }, data: { orderIndex: index + 1 } })
    )
  );
}

export async function listTasks(userId, query = {}) {
  const where = { userId };

  if (query.projectId === 'none') where.projectId = null;
  else if (query.projectId) where.projectId = Number(query.projectId);

  if (query.status) where.status = query.status;
  if (query.priority) where.priority = query.priority;
  if (query.tagId) where.tags = { some: { tagId: Number(query.tagId) } };
  if (query.search) where.title = { contains: String(query.search) };

  if (query.dueDate) where.dueDate = parseDateOnly(query.dueDate);
  else if (query.from || query.to) {
    where.dueDate = {
      ...(query.from ? { gte: parseDateOnly(query.from) } : {}),
      ...(query.to ? { lte: parseDateOnly(query.to) } : {}),
    };
  }

  const tasks = await prisma.task.findMany({
    where,
    include: TASK_INCLUDE,
    orderBy: [{ status: 'asc' }, { orderIndex: 'asc' }, { createdAt: 'desc' }],
  });

  return tasks.map(toTaskDTO);
}

export async function getTask(userId, taskId) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    include: TASK_INCLUDE,
  });
  if (!task) throw notFound('Tarefa não encontrada.');
  return toTaskDTO(task);
}

export async function createTask(userId, payload) {
  const { tagIds = [], ...data } = payload;

  if (data.projectId) await requireProjectOwner(userId, data.projectId);
  await requireTagsOwner(userId, tagIds);

  if (data.startDate && data.dueDate && data.dueDate < data.startDate) {
    throw badRequest('A data de vencimento deve ser posterior à data de início.');
  }

  const orderIndex = await nextOrderIndex(userId, data.projectId ?? null, data.status);

  const task = await prisma.task.create({
    data: {
      userId,
      projectId: data.projectId ?? null,
      title: data.title,
      description: data.description ?? null,
      status: data.status,
      priority: data.priority,
      startDate: parseDateOnly(data.startDate),
      dueDate: parseDateOnly(data.dueDate),
      completedAt: data.status === 'DONE' ? new Date() : null,
      orderIndex,
      ...(tagIds.length ? { tags: { create: tagIds.map((tagId) => ({ tagId })) } } : {}),
    },
    include: TASK_INCLUDE,
  });

  return toTaskDTO(task);
}

export async function updateTask(userId, taskId, payload) {
  const current = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { id: true, status: true, completedAt: true },
  });
  if (!current) throw notFound('Tarefa não encontrada.');

  const { tagIds, ...data } = payload;

  if (data.projectId) await requireProjectOwner(userId, data.projectId);
  if (tagIds) await requireTagsOwner(userId, tagIds);

  if (data.startDate && data.dueDate && data.dueDate < data.startDate) {
    throw badRequest('A data de vencimento deve ser posterior à data de início.');
  }

  // Mantém completedAt coerente com o status
  let completedAt = current.completedAt;
  if (data.status && data.status !== current.status) {
    completedAt = data.status === 'DONE' ? new Date() : null;
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      projectId: data.projectId ?? null,
      title: data.title,
      description: data.description ?? null,
      status: data.status,
      priority: data.priority,
      startDate: parseDateOnly(data.startDate),
      dueDate: parseDateOnly(data.dueDate),
      completedAt,
      ...(tagIds ? { tags: { deleteMany: {}, create: tagIds.map((tagId) => ({ tagId })) } } : {}),
    },
    include: TASK_INCLUDE,
  });

  return toTaskDTO(task);
}

/** PATCH /tasks/:id/status — usado pelo Kanban (arrastar ou seletor). */
export async function updateTaskStatus(userId, taskId, status) {
  const current = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { id: true, status: true, projectId: true },
  });
  if (!current) throw notFound('Tarefa não encontrada.');

  const orderIndex =
    current.status === status ? undefined : await nextOrderIndex(userId, current.projectId, status);

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      status,
      completedAt: status === 'DONE' ? new Date() : null,
      ...(orderIndex ? { orderIndex } : {}),
    },
    include: TASK_INCLUDE,
  });

  return toTaskDTO(task);
}

/** PATCH /tasks/:id/order — reordenação manual dentro da coluna. */
export async function updateTaskOrder(userId, taskId, { orderIndex, status }) {
  const current = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { id: true, status: true, projectId: true },
  });
  if (!current) throw notFound('Tarefa não encontrada.');

  const targetStatus = status ?? current.status;

  await prisma.task.update({
    where: { id: taskId },
    data: { orderIndex, status: targetStatus },
  });

  await renumberColumn(userId, current.projectId, targetStatus);

  return getTask(userId, taskId);
}

export async function deleteTask(userId, taskId) {
  const result = await prisma.task.deleteMany({ where: { id: taskId, userId } });
  if (result.count === 0) throw notFound('Tarefa não encontrada.');
}

// ----------------------------- Checklist -----------------------------------

/** Garante que o item pertence a uma tarefa do usuário. */
async function requireChecklistItem(userId, taskId, itemId) {
  const item = await prisma.taskChecklistItem.findFirst({
    where: { id: itemId, task: { id: taskId, userId } },
  });
  if (!item) throw notFound('Item do checklist não encontrado.');
  return item;
}

export async function createChecklistItem(userId, taskId, { title }) {
  await requireTaskOwner(userId, taskId);

  const aggregate = await prisma.taskChecklistItem.aggregate({
    where: { taskId },
    _max: { orderIndex: true },
  });

  const item = await prisma.taskChecklistItem.create({
    data: { taskId, title, orderIndex: (aggregate._max.orderIndex ?? 0) + 1 },
  });

  return getTask(userId, taskId).then((task) => ({ item, task }));
}

export async function updateChecklistItem(userId, taskId, itemId, { title }) {
  await requireChecklistItem(userId, taskId, itemId);
  await prisma.taskChecklistItem.update({ where: { id: itemId }, data: { title } });
  return getTask(userId, taskId);
}

export async function toggleChecklistItem(userId, taskId, itemId) {
  const item = await requireChecklistItem(userId, taskId, itemId);
  await prisma.taskChecklistItem.update({
    where: { id: itemId },
    data: { completed: !item.completed },
  });
  return getTask(userId, taskId);
}

export async function deleteChecklistItem(userId, taskId, itemId) {
  await requireChecklistItem(userId, taskId, itemId);
  await prisma.taskChecklistItem.delete({ where: { id: itemId } });
  return getTask(userId, taskId);
}

export { AppError };
