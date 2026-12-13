/** Formatação de datas em português (sempre dd/MM/yyyy). */

/** "2026-12-25" -> Date local (meio-dia, para evitar deslocamento de fuso). */
function parseDateOnly(value) {
  if (!value) return null;
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function formatDateBR(value) {
  const date = parseDateOnly(value);
  if (!date || Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR').format(date);
}

export function formatDateLongBR(value) {
  const date = parseDateOnly(value);
  if (!date || Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatTimeBR(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(date);
}

export function todayISO() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Converte "YYYY-MM-DD" em "DD/MM" (usado em cartões compactos). */
export function formatShortDate(value) {
  const date = parseDateOnly(value);
  if (!date || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(date);
}

/** Prazo atrasado? Compara apenas datas puras. */
export function isOverdue(dateOnly) {
  if (!dateOnly) return false;
  return String(dateOnly) < todayISO();
}

export { parseDateOnly };
