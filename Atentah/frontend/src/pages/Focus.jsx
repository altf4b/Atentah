import { useEffect, useState } from 'react';

import PomodoroTimer from '../components/focus/PomodoroTimer.jsx';
import AmbientPlayer from '../components/focus/AmbientPlayer.jsx';
import { Checkbox, Select } from '../components/ui/Fields.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import { useFocus } from '../contexts/FocusContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { taskService } from '../services/taskService.js';

export default function Focus() {
  const { timer, notifications, activeTask, setActiveTask } = useFocus();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  useEffect(() => {
    let active = true;

    taskService
      .list()
      .then((data) => active && setTasks(data.filter((task) => task.status !== 'DONE')))
      .catch(() => active && setTasks([]))
      .finally(() => active && setLoadingTasks(false));

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-3xl text-ink">Foco</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-soft">
          Um ciclo de concentração por vez: escolha uma tarefa, ajuste o tempo e silencie as
          distrações com um som ambiente.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PomodoroTimer />
        </div>
        <AmbientPlayer />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Tarefa da sessão */}
        <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
          <h2 className="font-display text-lg text-ink">Tarefa desta sessão</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Opcional. Serve para lembrar no que você está trabalhando durante o ciclo.
          </p>

          <div className="mt-3">
            <Select
              label="Tarefa em aberto"
              value={activeTask?.id ?? ''}
              disabled={loadingTasks}
              onChange={(event) => {
                const id = Number(event.target.value);
                const task = tasks.find((item) => item.id === id) ?? null;
                setActiveTask(task ? { id: task.id, title: task.title } : null);
              }}
            >
              <option value="">Nenhuma</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </Select>
          </div>

          {loadingTasks && <p className="mt-2 text-xs text-ink-soft">Carregando tarefas…</p>}
          {!loadingTasks && tasks.length === 0 && (
            <p className="mt-2 text-xs text-ink-soft">
              Você não tem tarefas em aberto. Crie uma na página de Projetos.
            </p>
          )}
        </section>

        {/* Preferências */}
        <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-card p-5">
          <h2 className="font-display text-lg text-ink">Preferências</h2>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Foco (min)"
              type="number"
              min="1"
              max="120"
              value={timer.settings.focusMinutes}
              onChange={(event) => timer.updateSettings({ focusMinutes: Number(event.target.value) })}
            />
            <Input
              label="Pausa (min)"
              type="number"
              min="1"
              max="60"
              value={timer.settings.shortBreakMinutes}
              onChange={(event) =>
                timer.updateSettings({ shortBreakMinutes: Number(event.target.value) })
              }
            />
            <Input
              label="Pausa longa"
              type="number"
              min="1"
              max="60"
              value={timer.settings.longBreakMinutes}
              onChange={(event) =>
                timer.updateSettings({ longBreakMinutes: Number(event.target.value) })
              }
            />
          </div>

          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <Checkbox
              label="Tocar alarme ao terminar"
              checked={timer.settings.chimeEnabled}
              onChange={(event) => timer.updateSettings({ chimeEnabled: event.target.checked })}
            />

            <Checkbox
              label="Notificações do navegador"
              checked={notifications.enabled}
              disabled={!notifications.supported || notifications.permission === 'denied'}
              onChange={async (event) => {
                const ok = await notifications.changeEnabled(event.target.checked);
                if (!ok && event.target.checked) {
                  toast.error('Permissão de notificação não concedida pelo navegador.');
                }
              }}
            />

            {!notifications.supported && (
              <p className="text-xs text-ink-soft">Este navegador não suporta notificações.</p>
            )}

            {notifications.supported && notifications.permission === 'denied' && (
              <p className="text-xs text-[#8C3A30]">
                Permissão bloqueada. Libere as notificações nas configurações do site.
              </p>
            )}

            {notifications.supported && notifications.permission === 'default' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  const result = await notifications.requestPermission();
                  if (result === 'granted') toast.success('Notificações ativadas.');
                  else toast.error('Permissão não concedida.');
                }}
              >
                Permitir notificações
              </Button>
            )}

            <p className="text-xs text-ink-soft">
              As notificações funcionam enquanto o Atentah estiver aberto no navegador. Isso é uma
              limitação das APIs nativas — aviso com o navegador fechado exigiria Service Worker e
              Web Push, fora do escopo deste projeto.
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
        <h2 className="font-display text-lg text-ink">Como o ciclo funciona</h2>
        <ol className="mt-2 grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
          <li>1. Foco de {timer.settings.focusMinutes} minutos.</li>
          <li>2. Pausa curta de {timer.settings.shortBreakMinutes} minutos.</li>
          <li>3. A cada 4 ciclos de foco, pausa longa de {timer.settings.longBreakMinutes} minutos.</li>
          <li>4. Ao terminar uma fase, o timer para e avisa — quem inicia a próxima é você.</li>
        </ol>
      </section>
    </div>
  );
}
