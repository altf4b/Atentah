import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { PHASE_LABELS, useFocusTimer } from '../hooks/useFocusTimer.js';
import { useAmbientSound } from '../hooks/useAmbientSound.js';
import { useNotifications } from '../hooks/useNotifications.js';
import { useToast } from './ToastContext.jsx';
import { playChime } from '../utils/chime.js';
import {
  loadActiveTask,
  loadFocusSettings,
  saveActiveTask,
  saveFocusSettings,
} from '../utils/focusSettings.js';

const FocusContext = createContext(null);

/**
 * Uma única instância do Pomodoro, do player de sons e das notificações
 * para toda a aplicação. Isso garante que:
 *  - nunca existam dois timers rodando ao mesmo tempo;
 *  - o som continue tocando ao navegar entre páginas;
 *  - o estado sobreviva a recarregamentos (localStorage).
 */
export function FocusProvider({ children }) {
  const toast = useToast();

  const [initialPrefs] = useState(loadFocusSettings);
  const ambient = useAmbientSound({
    sound: initialPrefs.ambientSound,
    volume: initialPrefs.volume,
  });
  const notifications = useNotifications();
  const [activeTask, setActiveTaskState] = useState(loadActiveTask);

  const handleComplete = useCallback(
    ({ finishedPhase, nextPhase }) => {
      const finished = PHASE_LABELS[finishedPhase];
      const next = PHASE_LABELS[nextPhase].toLowerCase();

      // 1. aviso sonoro (respeita a preferência)
      if (loadFocusSettings().chimeEnabled) playChime();

      // 2. aviso visual dentro do app (sempre funciona)
      toast.success(`${finished} concluído. Próximo: ${next}.`);

      // 3. notificação do navegador, se permitida e habilitada
      notifications.notify(
        `Atentah — ${finished} concluído`,
        `Hora de ${next}${activeTask ? ` · ${activeTask.title}` : ''}.`
      );
    },
    [toast, notifications, activeTask]
  );

  const timer = useFocusTimer({ onComplete: handleComplete });

  // Mantém as preferências de áudio salvas sem criar estado duplicado
  useEffect(() => {
    saveFocusSettings({ ambientSound: ambient.sound, volume: ambient.volume });
  }, [ambient.sound, ambient.volume]);

  const setActiveTask = useCallback((task) => {
    setActiveTaskState(task);
    saveActiveTask(task);
  }, []);

  const value = {
    timer,
    ambient,
    notifications,
    activeTask,
    setActiveTask,
  };

  return <FocusContext.Provider value={value}>{children}</FocusContext.Provider>;
}

export function useFocus() {
  const context = useContext(FocusContext);
  if (!context) throw new Error('useFocus deve ser usado dentro de <FocusProvider>.');
  return context;
}
