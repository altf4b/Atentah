import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_FOCUS_SETTINGS,
  loadFocusSettings,
  loadFocusState,
  saveFocusSettings,
  saveFocusState,
} from '../utils/focusSettings.js';

export const PHASE_LABELS = {
  focus: 'Foco',
  shortBreak: 'Pausa curta',
  longBreak: 'Pausa longa',
};

export const LONG_BREAK_EVERY = 4;

/** Duração da fase em milissegundos, a partir das preferências. */
export function phaseDurationMs(phase, settings = DEFAULT_FOCUS_SETTINGS) {
  const minutes =
    phase === 'focus'
      ? settings.focusMinutes
      : phase === 'shortBreak'
        ? settings.shortBreakMinutes
        : settings.longBreakMinutes;

  return Math.max(1, Number(minutes) || 1) * 60_000;
}

const formatTime = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = String(Math.floor(total / 60)).padStart(2, '0');
  const seconds = String(total % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
};

/**
 * Pomodoro baseado em TIMESTAMP — não em decremento de contador.
 *
 * Guardamos `endsAt` (momento em que a fase termina) e, a cada 250 ms, apenas
 * repintamos a partir de `endsAt - Date.now()`. Assim, mesmo com o navegador
 * estrangulando timers em abas inativas, o tempo exibido continua correto.
 *
 * Uma única instância vive no FocusProvider, o que impede dois timers rodando.
 */
export function useFocusTimer({ onComplete } = {}) {
  const restored = useRef(loadFocusState()).current;
  const initialSettings = useRef(loadFocusSettings()).current;

  const [settings, setSettings] = useState(initialSettings);
  const [phase, setPhase] = useState(restored?.phase ?? 'focus');
  const [sessions, setSessions] = useState(restored?.sessions ?? 0);
  const [running, setRunning] = useState(
    Boolean(restored?.running && restored?.endsAt && restored.endsAt > Date.now())
  );
  const [remainingMs, setRemainingMs] = useState(() => {
    const restoredPhase = restored?.phase ?? 'focus';

    if (restored?.running && restored?.endsAt) {
      // A aba ficou aberta e a fase terminou enquanto estávamos fora:
      // recomeça a fase do zero em vez de mostrar tempo inconsistente.
      if (restored.endsAt <= Date.now()) return phaseDurationMs(restoredPhase, initialSettings);
      return restored.endsAt - Date.now();
    }

    if (typeof restored?.remainingMs === 'number' && restored.remainingMs > 0) {
      return restored.remainingMs;
    }
    return phaseDurationMs(restoredPhase, initialSettings);
  });

  // `restored` pode ser null (primeiro acesso): nunca leia sem optional chaining
  const endsAtRef = useRef(running && restored?.endsAt ? restored.endsAt : null);
  const phaseRef = useRef(phase);
  const sessionsRef = useRef(sessions);
  const settingsRef = useRef(settings);
  const runningRef = useRef(running);
  const remainingRef = useRef(remainingMs);
  const onCompleteRef = useRef(onComplete);
  const finishingRef = useRef(false);
  const finishRef = useRef(() => {});

  phaseRef.current = phase;
  sessionsRef.current = sessions;
  settingsRef.current = settings;
  runningRef.current = running;
  remainingRef.current = remainingMs;
  onCompleteRef.current = onComplete;

  // ------------------------- fim de uma fase -------------------------------
  finishRef.current = () => {
    if (finishingRef.current) return;
    finishingRef.current = true;

    const finishedPhase = phaseRef.current;
    let nextPhase = 'focus';
    let nextSessions = sessionsRef.current;

    if (finishedPhase === 'focus') {
      nextSessions += 1;
      nextPhase = nextSessions % LONG_BREAK_EVERY === 0 ? 'longBreak' : 'shortBreak';
    }

    endsAtRef.current = null;
    setSessions(nextSessions);
    setPhase(nextPhase);
    setRunning(false);
    setRemainingMs(phaseDurationMs(nextPhase, settingsRef.current));

    onCompleteRef.current?.({ finishedPhase, nextPhase, sessions: nextSessions });
    finishingRef.current = false;
  };

  // Repintura periódica: o valor real vem sempre de endsAt
  useEffect(() => {
    if (!running) return undefined;

    const id = window.setInterval(() => {
      const left = (endsAtRef.current ?? 0) - Date.now();
      if (left <= 0) finishRef.current();
      else setRemainingMs(left);
    }, 250);

    return () => window.clearInterval(id);
  }, [running]);

  // Persiste apenas o essencial (nunca a cada segundo)
  useEffect(() => {
    saveFocusState({
      phase,
      running,
      endsAt: running ? endsAtRef.current : null,
      remainingMs: Math.round(remainingRef.current),
      sessions,
    });
  }, [phase, running, sessions]);

  // ---------------------------- controles ----------------------------------
  const start = useCallback(() => {
    finishingRef.current = false;
    const left = Math.max(remainingRef.current, 1000);
    endsAtRef.current = Date.now() + left;
    setRemainingMs(left);
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    if (endsAtRef.current) {
      setRemainingMs(Math.max(endsAtRef.current - Date.now(), 0));
      endsAtRef.current = null;
    }
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    endsAtRef.current = null;
    setRunning(false);
    setRemainingMs(phaseDurationMs(phaseRef.current, settingsRef.current));
  }, []);

  const switchPhase = useCallback((nextPhase) => {
    endsAtRef.current = null;
    setRunning(false);
    setPhase(nextPhase);
    setRemainingMs(phaseDurationMs(nextPhase, settingsRef.current));
  }, []);

  const skip = useCallback(() => {
    const current = phaseRef.current;
    let next = 'focus';

    if (current === 'focus') {
      const finished = sessionsRef.current;
      next = finished > 0 && finished % LONG_BREAK_EVERY === 0 ? 'longBreak' : 'shortBreak';
    }

    switchPhase(next);
  }, [switchPhase]);

  const updateSettings = useCallback((patch) => {
    const next = { ...settingsRef.current, ...patch };
    const durationsChanged = ['focusMinutes', 'shortBreakMinutes', 'longBreakMinutes'].some(
      (key) => key in patch && patch[key] !== settingsRef.current[key]
    );

    setSettings(next);
    saveFocusSettings(next);

    // Só mexe no relógio se a duração da fase atual realmente mudou e o timer está parado
    if (durationsChanged && !runningRef.current) {
      setRemainingMs(phaseDurationMs(phaseRef.current, next));
    }
  }, []);

  const totalMs = phaseDurationMs(phase, settings);
  const progress = totalMs > 0 ? Math.min(1, Math.max(0, 1 - remainingMs / totalMs)) : 0;

  return {
    phase,
    phaseLabel: PHASE_LABELS[phase],
    isFocus: phase === 'focus',
    running,
    remainingMs,
    totalMs,
    progress,
    timeLabel: formatTime(remainingMs),
    sessions,
    settings,
    start,
    pause,
    reset,
    skip,
    switchPhase,
    updateSettings,
  };
}
