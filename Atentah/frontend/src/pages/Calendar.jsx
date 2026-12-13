import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import ptBrLocale from '@fullcalendar/core/locales/pt-br';

import EventModal from '../components/calendar/EventModal.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Button from '../components/ui/Button.jsx';
import { Select } from '../components/ui/Fields.jsx';
import { ColorDot } from '../components/ui/Display.jsx';
import { calendarService } from '../services/calendarService.js';
import { eventService } from '../services/eventService.js';
import { projectService } from '../services/projectService.js';
import { tagService } from '../services/tagService.js';
import { toFullCalendarEntries } from '../utils/calendarMap.js';
import { useToast } from '../contexts/ToastContext.jsx';

const pad = (value) => String(value).padStart(2, '0');
const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export default function Calendar() {
  const navigate = useNavigate();
  const toast = useToast();
  const calendarRef = useRef(null);

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [holidaysError, setHolidaysError] = useState(null);

  const [projects, setProjects] = useState([]);
  const [tags, setTags] = useState([]);
  const [projectFilter, setProjectFilter] = useState('');

  const [range, setRange] = useState(null);
  const [modal, setModal] = useState({ open: false, event: null, defaults: null });

  const fetchRange = useCallback(
    async (start, end, projectId) => {
      setLoading(true);
      setError('');
      try {
        const payload = await calendarService.range({
          start,
          end,
          projectId: projectId || undefined,
        });
        setEntries(toFullCalendarEntries(payload));
        setHolidaysError(payload.holidaysError ?? null);
      } catch (apiError) {
        setError(apiError.message);
        setEntries([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    Promise.all([projectService.list(), tagService.list()])
      .then(([projectsData, tagsData]) => {
        setProjects(projectsData);
        setTags(tagsData);
      })
      .catch(() => {});
  }, []);

  // Busca apenas o intervalo visível (nunca o banco inteiro)
  function handleDatesSet(info) {
    const start = toISO(info.view.currentStart);
    const end = toISO(new Date(info.view.currentEnd.getTime() - 24 * 60 * 60 * 1000));
    setRange({ start, end });
    fetchRange(start, end, projectFilter);
  }

  useEffect(() => {
    if (range) fetchRange(range.start, range.end, projectFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectFilter]);

  function refresh() {
    if (range) fetchRange(range.start, range.end, projectFilter);
  }

  async function handleEventClick(info) {
    const { kind, eventId, taskId, projectId } = info.event.extendedProps;

    if (kind === 'holiday') return;

    if (kind === 'task') {
      navigate(`/projetos/${projectId ?? 'sem-projeto'}?tarefa=${taskId}`);
      return;
    }

    try {
      const fullEvent = await eventService.get(eventId);
      setModal({ open: true, event: fullEvent, defaults: null });
    } catch (apiError) {
      toast.error(apiError.message);
    }
  }

  function handleDateClick(info) {
    const day = info.dateStr.slice(0, 10);

    if (info.allDay) {
      setModal({ open: true, event: null, defaults: { allDay: true, startAt: day, endAt: day } });
      return;
    }

    const start = info.dateStr.slice(0, 16);
    const [hours, minutes] = start.slice(11, 16).split(':').map(Number);
    const endHour = pad(Math.min(hours + 1, 23));
    setModal({
      open: true,
      event: null,
      defaults: { allDay: false, startAt: start, endAt: `${day}T${endHour}:${pad(minutes)}` },
    });
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-ink">Calendário</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Eventos, prazos de tarefas e feriados nacionais no mesmo lugar.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-52">
            <Select
              label="Projeto"
              value={projectFilter}
              onChange={(event) => setProjectFilter(event.target.value)}
            >
              <option value="">Todos os projetos</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={() => setModal({ open: true, event: null, defaults: null })}>
            + Novo evento
          </Button>
        </div>
      </header>

      {/* Legenda das origens */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <ColorDot color="sky" /> Evento
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-[2px] border border-dashed border-ink-soft" />
          Prazo de tarefa
        </span>
        <span className="flex items-center gap-1.5">
          <ColorDot color="olive" /> Feriado (BrasilAPI)
        </span>
      </div>

      {holidaysError && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[#F2AE49] bg-[#FDF5E6] px-4 py-2.5 text-sm text-[#7E5510]">
          <span>{holidaysError} O restante do calendário continua funcionando.</span>
          <button type="button" onClick={refresh} className="underline underline-offset-2">
            Tentar novamente
          </button>
        </div>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[#E9A79F] bg-[#FDF3F2] px-4 py-2.5 text-sm text-[#8C3A30]">
          <span>{error}</span>
          <button type="button" onClick={refresh} className="underline underline-offset-2">
            Tentar novamente
          </button>
        </div>
      )}

      <section className="atentah-calendar relative rounded-[var(--radius-card)] border border-line bg-card p-3">
        {loading && (
          <div className="absolute right-4 top-4 z-10">
            <Spinner label="Carregando…" />
          </div>
        )}

        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale={ptBrLocale}
          timeZone="America/Sao_Paulo"
          height="auto"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          buttonText={{ today: 'Hoje', month: 'Mês', week: 'Semana', day: 'Dia' }}
          events={entries}
          datesSet={handleDatesSet}
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          dayMaxEvents={3}
          nowIndicator
          eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          allDayText="dia todo"
          noEventsText="Nenhum item neste período"
        />
      </section>

      <EventModal
        open={modal.open}
        event={modal.event}
        defaults={modal.defaults}
        projects={projects}
        tags={tags}
        onClose={() => setModal({ open: false, event: null, defaults: null })}
        onSaved={() => {
          setModal({ open: false, event: null, defaults: null });
          refresh();
        }}
        onDeleted={() => {
          setModal({ open: false, event: null, defaults: null });
          refresh();
        }}
        onTagsChanged={() => tagService.list().then(setTags).catch(() => {})}
      />
    </div>
  );
}
