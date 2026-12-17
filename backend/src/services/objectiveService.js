import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

const include = {
  milestones: { orderBy: { id: "asc" } },
  updates: { orderBy: { id: "desc" } },
  projects: { select: { id: true, name: true } },
  tasks: { select: { id: true, title: true } },
};

function format(objective) {
  const { progressType, currentValue, targetValue, milestones } = objective;
  let progress = 0;

  if (progressType === "NUMERIC" && targetValue) progress = (currentValue / targetValue) * 100;
  if (progressType === "MILESTONES" && milestones.length) {
    progress = (milestones.filter((m) => m.completed).length / milestones.length) * 100;
  }

  return { ...objective, progress: Math.min(100, Math.floor(progress)), isCompleted: progress >= 100 };
}

async function find(userId, id) {
  const objective = Number.isSafeInteger(id) &&
    (await prisma.objective.findFirst({ where: { id, userId }, include }));
  if (!objective) throw new HttpError(404, "Objetivo não encontrado.");
  return objective;
}

// Só permite associar projetos e tarefas do próprio usuário
async function prepare(userId, { projectIds, taskIds, ...data }) {
  const projects = await prisma.project.count({ where: { userId, id: { in: projectIds } } });
  const tasks = await prisma.task.count({ where: { userId, id: { in: taskIds } } });
  if (projects !== new Set(projectIds).size || tasks !== new Set(taskIds).size) {
    throw new HttpError(404, "Projeto ou tarefa não encontrado.");
  }

  return {
    values: { ...data, deadline: data.deadline && new Date(data.deadline) },
    projects: projectIds.map((id) => ({ id })),
    tasks: taskIds.map((id) => ({ id })),
  };
}

export async function list(userId) {
  const data = await prisma.objective.findMany({ where: { userId }, include, orderBy: { createdAt: "desc" } });
  return data.map(format);
}

export const getById = async (userId, id) => format(await find(userId, id));

export async function create(userId, data) {
  const { values, projects, tasks } = await prepare(userId, data);
  return format(await prisma.objective.create({
    data: { ...values, userId, projects: { connect: projects }, tasks: { connect: tasks } },
    include,
  }));
}

export async function update(userId, id, data) {
  await find(userId, id);
  const { values, projects, tasks } = await prepare(userId, data);
  return format(await prisma.objective.update({
    where: { id },
    data: { ...values, projects: { set: projects }, tasks: { set: tasks } },
    include,
  }));
}

export async function remove(userId, id) {
  await find(userId, id);
  await prisma.objective.delete({ where: { id } });
}

export async function addUpdate(userId, id, { value, note }) {
  const objective = await find(userId, id);
  if (objective.progressType !== "NUMERIC") {
    throw new HttpError(422, "Este objetivo usa marcos.");
  }
  return format(await prisma.objective.update({
    where: { id },
    data: { currentValue: value, updates: { create: { value, note } } },
    include,
  }));
}

const milestoneData = (data, previous) => ({
  ...data,
  deadline: data.deadline && new Date(data.deadline),
  completedAt: data.completed ? previous || new Date() : null,
});

async function findMilestone(userId, id, milestoneId) {
  const objective = await find(userId, id);
  const milestone = objective.milestones.find((m) => m.id === milestoneId);
  if (!milestone) throw new HttpError(404, "Marco não encontrado.");
  return milestone;
}

export async function addMilestone(userId, id, data) {
  await find(userId, id);
  return prisma.objectiveMilestone.create({ data: { ...milestoneData(data), objectiveId: id } });
}

export async function updateMilestone(userId, id, milestoneId, data) {
  const milestone = await findMilestone(userId, id, milestoneId);
  return prisma.objectiveMilestone.update({
    where: { id: milestoneId },
    data: milestoneData(data, milestone.completedAt),
  });
}

export async function removeMilestone(userId, id, milestoneId) {
  await findMilestone(userId, id, milestoneId);
  await prisma.objectiveMilestone.delete({ where: { id: milestoneId } });
}