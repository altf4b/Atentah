# 🎯 Atentah

Sistema de produtividade e organização pessoal desenvolvido como aplicação web Full Stack. O Atentah unifica gerenciamento de tarefas, projetos, calendário e ferramentas de foco em uma interface moderna e minimalista.

---

## 📋 Descrição do Projeto

O **Atentah** é uma plataforma de produtividade pessoal que ajuda o usuário a planejar, executar e acompanhar suas atividades diárias de forma integrada.

O sistema permite organizar tarefas e projetos, visualizar compromissos em um calendário, e conta com ferramentas específicas para manter o foco, como reprodutor de sons ambientes, temporizador estilo Pomodoro e notificações do navegador.

### Principais áreas do sistema:

- **Dashboard** — visão geral no estilo GitHub, com resumo de atividades e progresso
- **Projetos** — organização de tarefas em quadro Kanban
- **Calendário** — visualização de eventos, prazos e feriados
- **Ferramentas de Foco** — sons ambientes, temporizador e notificações

---

## ✨ Funcionalidades Principais

- **Dashboard estilo GitHub** com visão consolidada das atividades e progresso
- Gerenciamento de projetos com quadro **Kanban** (Backlog → A fazer → Em andamento → Concluído)
- Criação e edição de tarefas com prazos, prioridades e status
- **Calendário** com eventos e visualização de prazos
- Criação e edição de eventos com recorrência, cores e vínculo a projetos
- Registro automático de feriados como eventos no calendário
- **Reprodutor de sons ambientes** para concentração (chuva, ruído marrom, etc.)
- **Temporizador / alarme** no estilo Pomodoro
- **Notificações do navegador** com som
- Autenticação de usuários (login e registro)
- Interface em Dark Mode minimalista

## 🛠️ Tecnologias Sugeridas / Utilizadas

| Camada          | Escolha            |
| --------------- | ------------------ |
| Linguagem       | JavaScript         |
| Frontend        | React + Vite       |
| CSS             | Tailwind + CSS     |
| Backend         | Node.js + Express  |
| Banco           | MySQL              |
| ORM             | Prisma             |
| Autenticação    | JWT + bcryptjs     |
| Validação       | Zod                |
| API externa     | BrasilAPI          |
| Calendário      | FullCalendar       |
| Deploy          | Vercel + Render    |
| Banco hospedado | TiDB Cloud Starter |
| Versionamento   | Git + GitHub       |

## 🚀 Como executar localmente
Requisitos: Node.js, Git e MySQL.

```bash
git clone https://github.com/altf4b/Atentah.git
cd Atentah
```

No MySQL, crie o banco:

```sql
CREATE DATABASE atentah CHARACTER SET utf8mb4;
```

### Backend
Em `backend/`, copie `.env.example` para `.env` e preencha a senha do banco e o `JWT_SECRET`.

```bash
cd backend
npm install
npx prisma migrate deploy
npx prisma generate
npm run dev
```

### Frontend
Em outro terminal, copie `frontend/.env.example` para `frontend/.env`.

```bash
cd frontend
npm install
npm run dev
```

Acesse http://localhost:5173.
