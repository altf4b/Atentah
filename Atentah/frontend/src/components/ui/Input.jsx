export default function Input({ label, id, error, hint, className = '', ...rest }) {
  const inputId = id ?? `campo-${label?.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-erro` : undefined}
        className={[
          'rounded-[var(--radius-button)] border bg-card px-3 py-2.5 text-sm text-ink',
          'placeholder:text-ink-soft/60 transition-colors',
          error ? 'border-[#B4483C]' : 'border-line hover:border-ink-soft/40',
          className,
        ].join(' ')}
        {...rest}
      />
      {error ? (
        <p id={`${inputId}-erro`} className="text-xs text-[#B4483C]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}
