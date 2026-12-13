import { useCallback, useEffect, useState } from 'react';
import { loadFocusSettings, saveFocusSettings } from '../utils/focusSettings.js';

/**
 * Notificações do navegador (Notifications API).
 *
 * Limitação real e documentada: funcionam enquanto a aplicação está aberta.
 * Notificação com o navegador fechado exigiria Service Worker + Web Push,
 * que estão fora do escopo aprovado.
 */
export function useNotifications() {
  const supported = typeof window !== 'undefined' && 'Notification' in window;

  const [permission, setPermission] = useState(() => (supported ? window.Notification.permission : 'unsupported'));
  const [enabled, setEnabled] = useState(() => loadFocusSettings().notificationsEnabled);

  useEffect(() => {
    if (!supported) return undefined;
    // Mantém o estado sincronizado se o usuário mudar a permissão pelo navegador
    const sync = () => setPermission(window.Notification.permission);
    window.addEventListener('focus', sync);
    return () => window.removeEventListener('focus', sync);
  }, [supported]);

  /** Só deve ser chamada a partir de um clique (exigência dos navegadores). */
  const requestPermission = useCallback(async () => {
    if (!supported) return 'unsupported';

    const result = await window.Notification.requestPermission();
    setPermission(result);

    if (result === 'granted') {
      setEnabled(true);
      saveFocusSettings({ notificationsEnabled: true });
    }
    return result;
  }, [supported]);

  const changeEnabled = useCallback(
    async (value) => {
      if (value && supported && window.Notification.permission !== 'granted') {
        const result = await requestPermission();
        if (result !== 'granted') return false;
      }
      setEnabled(value);
      saveFocusSettings({ notificationsEnabled: value });
      return true;
    },
    [supported, requestPermission]
  );

  const notify = useCallback(
    (title, body) => {
      if (!supported || !enabled || window.Notification.permission !== 'granted') return false;

      try {
        // silent: o alarme sonoro é gerado pelo próprio app
        new window.Notification(title, { body, silent: true });
        return true;
      } catch {
        return false;
      }
    },
    [supported, enabled]
  );

  return { supported, permission, enabled, changeEnabled, requestPermission, notify };
}
