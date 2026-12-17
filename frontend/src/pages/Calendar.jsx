import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import FullCalendar from "@fullcalendar/react";
import themePlugin from "@fullcalendar/react/themes/classic";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import ptBr from "@fullcalendar/react/locales/pt-br";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import EventModal from "../components/calendar/EventModal.jsx";
import * as eventService from "../services/eventService.js";
import { listProjects } from "../services/projectService.js";
import { listTags } from "../services/tagService.js";

const plugins = [themePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin];
const toolbar = { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" };
const select = "rounded-lg border border-line bg-card px-2 text-sm";

export default function Calendar() {
  const navigate = useNavigate();
  const [options, setOptions] = useState({ projects: [], tags: [] });
  const [filter, setFilter] = useState({ project: "", tag: "" });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([listProjects(false), listTags()])
      .then(([p, t]) => setOptions({ projects: p.data, tags: t.data }))
      .catch((err) => setError(err.message));
  }, []);

  // O FullCalendar chama esta função sempre que o período ou o filtro muda
  const loadEvents = useCallback(
    async (info) => {
      const start = info.startStr.slice(0, 10);
      const last = new Date(info.endStr.slice(0, 10));
      last.setUTCDate(last.getUTCDate() + 1); // folga por causa do fuso horário
      try {
        const { data } = await eventService.getCalendar(start, last.toISOString().slice(0, 10));
        return data
          .filter((e) => e.type === "holiday" || !filter.project || e.projectId === Number(filter.project))
          .filter((e) => e.type === "holiday" || !filter.tag || e.tagIds.includes(Number(filter.tag)))
          .map((e) => {
            const styles = {
              event: [e.title, `var(--color-${e.color}-light)`, `var(--color-${e.color}-dark)`],
              deadline: [`Prazo: ${e.title}`, "var(--color-ink)", "var(--color-card)"],
              holiday: [`Feriado: ${e.title}`, "var(--color-leaf-light)", "var(--color-leaf-dark)"],
              routine: [e.title, `var(--color-${e.color}-light)`, `var(--color-${e.color}-dark)`],
            };
            const [title, color, contrastColor] = styles[e.type];
            return { ...e, title, color, contrastColor, display: "block" };
          });
      } catch (err) {
        setError(err.message);
        return [];
      }
    },
    // version força uma nova busca depois de salvar
    [filter.project, filter.tag, version]
  );

  function newEvent(date = new Date(), allDay = false) {
    setError("");
    const endDate = allDay ? date : new Date(date.getTime() + 60 * 60 * 1000);
    const value = (d) => (allDay ? d.toLocaleDateString("sv-SE") : d.toISOString());
    setEditing({ allDay, startDate: value(date), endDate: value(endDate) });
  }

  async function handleClick({ event }) {
    const { type, sourceId, projectId } = event.extendedProps;
    if (type === "holiday") return;
    if (type === "routine") return navigate("/rotinas");
    if (type === "deadline") return navigate(`/projetos/${projectId ?? "none"}`);
    setError("");
    try {
      setEditing((await eventService.getEvent(sourceId)).data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function run(action) {
    setError("");
    try {
      await action();
      setEditing(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Calendário</h1>
        <div className="flex flex-wrap gap-2">
          {[["project", "Todos os projetos", options.projects], ["tag", "Todas as tags", options.tags]].map(
            ([key, label, list]) => (
              <select key={key} value={filter[key]} aria-label={label} className={select}
                onChange={(e) => setFilter({ ...filter, [key]: e.target.value })}>
                <option value="">{label}</option>
                {list.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            )
          )}
          <Button onClick={() => newEvent()}>Novo evento</Button>
        </div>
      </div>

      {error && !editing && <p role="alert" className="text-coral-dark">{error}</p>}

      <Card>
        <FullCalendar
          plugins={plugins}
          initialView="dayGridMonth"
          locale={ptBr}
          headerToolbar={toolbar}
          height="auto"
          events={loadEvents}
          dateClick={(info) => newEvent(info.date, info.allDay)}
          eventClick={handleClick}
        />
      </Card>

      {editing && (
        <EventModal
          event={editing}
          projects={options.projects}
          tags={options.tags}
          error={error}
          onClose={() => { setEditing(null); setError(""); }}
          onSave={(data) =>
            run(() => editing.id ? eventService.updateEvent(editing.id, data) : eventService.createEvent(data))}
          onDelete={() => window.confirm("Excluir este evento?") && run(() => eventService.deleteEvent(editing.id))}
        />
      )}
    </div>
  );
}