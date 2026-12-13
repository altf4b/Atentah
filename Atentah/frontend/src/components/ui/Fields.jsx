import { PALETTE } from '../../utils/constants.js';

/** Select com rótulo e erro, no mesmo padrão visual do Input. */
export function Select({ label, id, error, children, className = '', ...rest }) {
  const selectId = id ?? `select-${label?.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={[
          'rounded-[var(--radius-button)] border border-line bg-card px-3 py-2.5 text-sm text-ink',
          'transition-colors hover:border-ink-soft/40',
          className,
        ].join(' ')}
        {...rest}
      >
        {children}
      </select>
      {error && <p className="text-xs text-[#B4483C]">{error}</p>}
    </div>
  );
}

/** Área de texto (descrições são exibidas como texto puro, com quebras preservadas). */
export function Textarea({ label, id, error, hint, rows = 4, className = '', ...rest }) {
  const textareaId = id ?? `textarea-${label?.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={[
          'rounded-[var(--radius-button)] border border-line bg-card px-3 py-2.5 text-sm text-ink',
          'transition-colors hover:border-ink-soft/40',
          error ? 'border-[#B4483C]' : '',
          className,
        ].join(' ')}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-[#B4483C]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

export function Checkbox({ label, id, className = '', ...rest }) {
  const checkboxId = id ?? `check-${String(label).toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <label
      htmlFor={checkboxId}
      className={`flex cursor-pointer items-center gap-2 text-sm text-ink ${className}`}
    >
      <input
        id={checkboxId}
        type="checkbox"
        className="h-4 w-4 rounded border-line accent-[#2C2A29]"
        {...rest}
      />
      {label}
    </label>
  );
}

/** Seletor de cor da paleta (projetos, etiquetas e eventos). */
export function ColorPicker({ value, onChange, label = 'Cor' }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="flex flex-wrap gap-2">
        {Object.entries(PALETTE).map(([key, palette]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            title={palette.label}
            aria-label={palette.label}
            aria-pressed={value === key}
            className={[
              'h-7 w-7 rounded-full border-2 transition-transform hover:scale-105',
              value === key ? 'border-ink' : 'border-transparent',
            ].join(' ')}
            style={{ backgroundColor: palette.base }}
          />
        ))}
      </div>
    </div>
  );
}
