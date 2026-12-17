import { useEffect, useState } from "react";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import Input from "../components/common/Input.jsx";
import SoundPlayer from "../components/focus/SoundPlayer.jsx";
import { useFocus } from "../contexts/focusContext.js";
import { listAllTasks } from "../services/taskService.js";

const modes = { focus: "Foco", short: "Pausa curta", long: "Pausa longa" };

export default function Focus() {
  const focus = useFocus();
  const [tasks, setTasks] = useState([]);
  const [permission, setPermission] = useState(window.Notification?.permission ?? "unsupported");

  useEffect(() => {
    listAllTasks().then((res) => setTasks(res.data.filter((t) => t.status !== "DONE"))).catch(() => {});
  }, []);

  function handleSettings(event) {
    event.preventDefault();
    const entries = Object.entries(Object.fromEntries(new FormData(event.currentTarget)));
    focus.saveSettings(Object.fromEntries(entries.map(([k, v]) => [k, Number(v)])));
  }

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-3xl">Foco</h1>

      <Card className="space-y-4 text-center">
        <div className="flex flex-wrap justify-center gap-2">
          {Object.entries(modes).map(([key, label]) => (
            <Button key={key} variant={focus.timer.mode === key ? "primary" : "secondary"}
              onClick={() => focus.choose(key)}>{label}</Button>
          ))}
        </div>
        <p className="font-heading text-7xl tabular-nums" role="timer">{focus.clock}</p>
        <div className="flex justify-center gap-2">
          <Button onClick={focus.running ? focus.pause : focus.start}>{focus.running ? "Pausar" : "Iniciar"}</Button>
          <Button variant="secondary" onClick={() => focus.choose(focus.timer.mode)}>Reiniciar</Button>
        </div>
        <p className="text-sm text-muted">Sessões concluídas: {focus.count}</p>
        <select value={focus.taskId} onChange={(e) => focus.setTaskId(e.target.value)}
          aria-label="Tarefa em foco" className="w-full rounded-lg border border-line bg-card px-3 py-2 text-sm">
          <option value="">Sem tarefa</option>
          {tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>
      </Card>

      <Card>
        <h2 className="mb-3 text-xl">Durações (minutos)</h2>
        <form onSubmit={handleSettings} className="grid grid-cols-2 gap-3">
          {[["focus", "Foco"], ["short", "Pausa curta"], ["long", "Pausa longa"], ["cycles", "Ciclos até a longa"]]
            .map(([name, label]) => (
              <Input key={name} label={label} name={name} type="number" min={1} max={180}
                defaultValue={focus.settings[name]} required />
            ))}
          <Button type="submit" variant="secondary" className="col-span-2">Salvar durações</Button>
        </form>
      </Card>

      <SoundPlayer />

      {permission === "default" && (
        <Button variant="secondary" onClick={() => Notification.requestPermission().then(setPermission)}>
          Ativar notificações
        </Button>
      )}
      {permission === "denied" && <p className="text-sm text-muted">Notificações bloqueadas. O aviso aparecerá na tela.</p>}
    </div>
  );
}