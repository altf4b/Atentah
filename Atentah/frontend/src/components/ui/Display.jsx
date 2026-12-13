import { paletteOf } from '../../utils/constants.js';

/** Etiqueta/badge com contraste garantido (fundo suave + texto escuro). */
export function Badge({ color = 'gray', children, className = '' }) {
  const palette = paletteOf(color);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${className}`}
      style={{ backgroundColor: palette.soft, borderColor: palette.base, color: palette.ink }}
    >
      {children}
    </span>
  );
}

/** Bolinha de cor (indicador de projeto/prioridade). */
export function ColorDot({ color = 'gray', size = 8, className = '' }) {
  const palette = paletteOf(color);
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-full ${className}`}
      style={{ backgroundColor: palette.base, width: size, height: size }}
    />
  );
}

export function ProgressBar({ value = 0, color = 'leaf', className = '' }) {
  const palette = paletteOf(color);
  const safe = Math.min(Math.max(Number(value) || 0, 0), 100);
  return (
    <div
      className={`h-1.5 w-full overflow-hidden rounded-full bg-line ${className}`}
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full transition-all" style={{ width: `${safe}%`, backgroundColor: palette.base }} />
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-dashed border-line px-6 py-10 text-center">
      <p className="font-display text-base text-ink">{title}</p>
      {description && <p className="max-w-sm text-sm text-ink-soft">{description}</p>}
      {action}
    </div>
  );
}

export function StatCard({ label, value, hint, accent = 'sky' }) {
  const palette = paletteOf(accent);
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-card p-4">
      <div className="flex items-center gap-2">
        <ColorDot color={accent} />
        <p className="text-xs uppercase tracking-wide text-ink-soft">{label}</p>
      </div>
      <p className="mt-2 font-display text-2xl text-ink" style={{ color: palette.ink }}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}
