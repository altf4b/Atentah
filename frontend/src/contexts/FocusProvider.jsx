import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { playAlarm, stopSound, unlockAudio } from "../services/soundService.js";
import { FocusContext } from "./focusContext.js";

const defaults = { focus: 25, short: 5, long: 15, cycles: 4 };

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

export default function FocusProvider({ children }) {
  const { user } = useAuth();
  const key = `atentah-focus-${user.id}`;
  const [saved] = useState(() => load(key));
  const [settings, setSettings] = useState(saved.settings || defaults);
  const [timer, setTimer] = useState(
    saved.timer || { mode: "focus", endsAt: null, remaining: defaults.focus * 60000 }
  );
  const [count, setCount] = useState(saved.count || 0);
  const [taskId, setTaskId] = useState(saved.taskId || "");
  const [message, setMessage] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const running = Boolean(timer.endsAt);
  // Calculado pelo horário final, então não atrasa ao trocar de aba
  const left = running ? Math.max(0, timer.endsAt - now) : timer.remaining;

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify({ settings, timer, count, taskId }));
    } catch {
      // sem armazenamento, o timer continua funcionando
    }
  }, [key, settings, timer, count, taskId]);

  useEffect(() => stopSound, []);

  useEffect(() => {
    if (!timer.endsAt) return;
    const interval = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time < timer.endsAt) return;

      clearInterval(interval);
      const focused = timer.mode === "focus";
      const total = focused ? count + 1 : count;
      const mode = !focused ? "focus" : total % settings.cycles === 0 ? "long" : "short";
      const text = focused ? "Foco concluído! Hora da pausa." : "Pausa encerrada. Vamos focar?";

      setCount(total);
      setTimer({ mode, endsAt: null, remaining: settings[mode] * 60000 });
      setMessage(text);
      playAlarm();
      try {
        if (window.Notification?.permission === "granted") new Notification("Atentah", { body: text });
      } catch {
        // alguns celulares não permitem; o aviso na tela continua
      }
    }, 500);
    return () => clearInterval(interval);
  }, [timer, settings, count]);

  function start() {
    unlockAudio();
    setMessage("");
    setNow(Date.now());
    setTimer({ ...timer, endsAt: Date.now() + timer.remaining });
  }

  const pause = () => setTimer({ ...timer, endsAt: null, remaining: left });

  function choose(mode, values = settings) {
    setMessage("");
    setTimer({ mode, endsAt: null, remaining: values[mode] * 60000 });
  }

  function saveSettings(values) {
    setSettings(values);
    choose(timer.mode, values);
  }

  const seconds = Math.ceil(left / 1000);
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <FocusContext.Provider value={{ timer, running, clock, count, settings, taskId, message,
      start, pause, choose, saveSettings, setTaskId, setMessage }}>
      {children}
    </FocusContext.Provider>
  );
}