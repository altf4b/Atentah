export default function Spinner({ label = 'Carregando…', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center gap-3 text-ink-soft">
      <span
        aria-hidden="true"
        className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-ink"
      />
      <span className="text-sm">{label}</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper" role="status">
        {content}
      </div>
    );
  }

  return <div role="status">{content}</div>;
}
