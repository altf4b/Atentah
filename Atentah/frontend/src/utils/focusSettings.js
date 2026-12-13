/**
 * Preferências e estado do módulo de Foco.
 * Ficam no localStorage (decisão aprovada no Kickoff: nada de tabela extra).
 * O banco continua sendo a fonte da verdade para tarefas, projetos e eventos.
 */

const SETTINGS_KEY = 'atentah:focus:settings';
const STATE_KEY = 'atentah:focus:state';
const TASK_KEY = 'atentah:focus:task';

export const DEFAULT_FOCUS_SETTINGS = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  ambientSound: 'white',
  volume: 0.4,
  chimeEnabled: true,
  notificationsEnabled: false,
};

function safeParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function loadFocusSettings() {
  if (typeof window === 'undefined') return { ...DEFAULT_FOCUS_SETTINGS };
  return { ...DEFAULT_FOCUS_SETTINGS, ...safeParse(window.localStorage.getItem(SETTINGS_KEY), {}) };
}

export function saveFocusSettings(patch) {
  if (typeof window === 'undefined') return;
  const next = { ...loadFocusSettings(), ...patch };
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}

/** Estado leve do timer (fase, se está rodando e quando termina). */
export function loadFocusState() {
  if (typeof window === 'undefined') return null;
  return safeParse(window.localStorage.getItem(STATE_KEY), null);
}

export function saveFocusState(state) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

/** Tarefa associada à sessão atual. */
export function loadActiveTask() {
  if (typeof window === 'undefined') return null;
  return safeParse(window.localStorage.getItem(TASK_KEY), null);
}

export function saveActiveTask(task) {
  if (typeof window === 'undefined') return;
  if (!task) window.localStorage.removeItem(TASK_KEY);
  else window.localStorage.setItem(TASK_KEY, JSON.stringify(task));
}
