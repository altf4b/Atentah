import * as service from "../../services/objectiveService.js";
import Button from "../common/Button.jsx";

const field = "min-w-0 rounded-lg border border-line bg-card px-2 py-1 text-sm";
const formatDate = (value) => new Date(value).toLocaleDateString("pt-BR");

export default function ObjectiveDetails({ objective, run }) {
  const { id, progressType, milestones, updates, projects, tasks } = objective;

  async function submit(event, action) {
    event.preventDefault();
    const form = event.currentTarget;
    const ok = await run(() => action(Object.fromEntries(new FormData(form))));
    if (ok) form.reset();
  }

  const saveMilestone = (m, values) =>
    service.updateMilestone(id, m.id, {
      title: m.title, deadline: m.deadline?.slice(0, 10) ?? null, completed: m.completed, ...values,
    });

  return (
    <div className="space-y-2 border-t border-line pt-3">
      {progressType === "NUMERIC" ? (
        <>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => submit(e, (d) =>
            service.addProgress(id, { value: Number(d.value), note: d.note }))}>
            <input name="value" type="number" min="0" step="any" required placeholder="Valor atual"
              aria-label="Valor atual" className={`${field} w-28`} />
            <input name="note" maxLength={500} placeholder="Nota" aria-label="Nota" className={`${field} flex-1`} />
            <Button type="submit" variant="secondary">Registrar</Button>
          </form>
          {updates.map((u) => (
            <p key={u.id} className="text-xs break-words text-muted">
              {formatDate(u.createdAt)}: {u.value} {u.note && `· ${u.note}`}
            </p>
          ))}
        </>
      ) : (
        <>
          {milestones.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-2">
              <input type="checkbox" checked={m.completed} aria-label={`Concluir ${m.title}`}
                onChange={() => run(() => saveMilestone(m, { completed: !m.completed }))} />
              <input defaultValue={m.title} maxLength={150} aria-label="Marco" className={`${field} flex-1`}
                onBlur={(e) => {
                  const title = e.target.value.trim();
                  if (title && title !== m.title) run(() => saveMilestone(m, { title }));
                }} />
              <input type="date" defaultValue={m.deadline?.slice(0, 10)} aria-label="Prazo do marco" className={field}
                onBlur={(e) => {
                  const deadline = e.target.value || null;
                  if (deadline !== (m.deadline?.slice(0, 10) ?? null)) run(() => saveMilestone(m, { deadline }));
                }} />
              <Button variant="secondary" aria-label={`Excluir ${m.title}`}
                onClick={() => run(() => service.deleteMilestone(id, m.id))}>×</Button>
            </div>
          ))}
          <form className="flex gap-2" onSubmit={(e) => submit(e, (d) => service.addMilestone(id, d))}>
            <input name="title" required maxLength={150} placeholder="Novo marco" aria-label="Novo marco"
              className={`${field} flex-1`} />
            <Button type="submit" variant="secondary">Adicionar</Button>
          </form>
        </>
      )}
      {projects.length > 0 && <p className="text-xs">Projetos: {projects.map((p) => p.name).join(", ")}</p>}
      {tasks.length > 0 && <p className="text-xs">Tarefas: {tasks.map((t) => t.title).join(", ")}</p>}
    </div>
  );
}