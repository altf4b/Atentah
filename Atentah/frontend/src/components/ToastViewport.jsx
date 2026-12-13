import { useToast } from '../contexts/ToastContext.jsx';

const STYLES = {
  success: 'border-[#82D986] bg-[#F2FAF2] text-[#2F5D33]',
  error: 'border-[#E9A79F] bg-[#FDF3F2] text-[#8C3A30]',
  info: 'border-line bg-card text-ink',
};

/** Área fixa onde as mensagens de feedback aparecem. */
export default function ToastViewport() {
  const { toasts, dismiss } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-[min(22rem,calc(100vw-2.5rem))] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={[
            'flex items-start justify-between gap-3 rounded-[var(--radius-card)] border px-4 py-3 text-sm shadow-sm',
            STYLES[toast.type] ?? STYLES.info,
          ].join(' ')}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismiss(toast.id)}
            className="shrink-0 text-xs opacity-60 hover:opacity-100"
            aria-label="Fechar mensagem"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
