/**
 * Seed de desenvolvimento.
 * Cria um usuário de teste e (se ele ainda não tiver projetos) um conjunto
 * mínimo de dados para validar calendário e dashboard.
 *
 * ATENÇÃO: credenciais apenas para uso local. Nunca use este seed em produção.
 *   e-mail: demo@atentah.app
 *   senha:  atentah123
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const dateOnly = (daysFromToday) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  return new Date(`${date.toISOString().slice(0, 10)}T00:00:00.000Z`);
};

const localDateTime = (daysFromToday, hour) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(hour, 0, 0, 0);
  return date;
};

async function main() {
  const email = 'demo@atentah.app';
  const passwordHash = await bcrypt.hash('atentah123', 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: 'Usuário Demo',
      email,
      passwordHash,
      settings: { create: {} },
    },
  });

  const projectCount = await prisma.project.count({ where: { userId: user.id } });

  if (projectCount === 0) {
    const faculdade = await prisma.project.create({
      data: {
        userId: user.id,
        name: 'Faculdade',
        description: 'Trabalhos, provas e leituras do semestre.',
        color: 'sky',
      },
    });

    const pessoal = await prisma.project.create({
      data: {
        userId: user.id,
        name: 'Pessoal',
        description: 'Organização da rotina e da casa.',
        color: 'mint',
      },
    });

    const tagFaculdade = await prisma.tag.create({
      data: { userId: user.id, name: 'faculdade', color: 'lavender' },
    });

    await prisma.task.createMany({
      data: [
        {
          userId: user.id,
          projectId: faculdade.id,
          title: 'Escrever relatório do projeto final',
          status: 'TODO',
          priority: 'HIGH',
          dueDate: dateOnly(3),
          orderIndex: 1,
        },
        {
          userId: user.id,
          projectId: faculdade.id,
          title: 'Revisar lista de estruturas de dados',
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
          dueDate: dateOnly(1),
          orderIndex: 1,
        },
        {
          userId: user.id,
          projectId: pessoal.id,
          title: 'Comprar mantimentos da semana',
          status: 'BACKLOG',
          priority: 'LOW',
          dueDate: dateOnly(5),
          orderIndex: 1,
        },
        {
          userId: user.id,
          projectId: null,
          title: 'Organizar a mesa de estudo',
          status: 'DONE',
          priority: 'NONE',
          completedAt: new Date(),
          orderIndex: 1,
        },
      ],
    });

    const firstTask = await prisma.task.findFirst({
      where: { userId: user.id, title: 'Escrever relatório do projeto final' },
    });

    if (firstTask) {
      await prisma.taskTag.create({ data: { taskId: firstTask.id, tagId: tagFaculdade.id } });
      await prisma.taskChecklistItem.createMany({
        data: [
          { taskId: firstTask.id, title: 'Levantar referências', completed: true, orderIndex: 1 },
          { taskId: firstTask.id, title: 'Escrever introdução', completed: false, orderIndex: 2 },
          { taskId: firstTask.id, title: 'Revisar formatação', completed: false, orderIndex: 3 },
        ],
      });
    }

    await prisma.event.createMany({
      data: [
        {
          userId: user.id,
          projectId: faculdade.id,
          title: 'Apresentação do projeto',
          startAt: localDateTime(2, 14),
          endAt: localDateTime(2, 16),
          color: 'coral',
        },
        {
          userId: user.id,
          title: 'Consulta médica',
          startAt: localDateTime(6, 9),
          endAt: localDateTime(6, 10),
          color: 'mint',
        },
      ],
    });

    console.log('Seed de demonstração criado (2 projetos, 4 tarefas, 2 eventos).');
  }

  console.log(`Seed concluído. Usuário de teste: ${user.email} (id ${user.id})`);
}

main()
  .catch((error) => {
    console.error('Falha no seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
