/**
 * Constantes visuais e rótulos em português.
 * As cores são guardadas no banco pela CHAVE (ex.: "sky"), nunca pelo hexadecimal.
 *
 * Nível 1 (base): indicadores, pontos, bordas.
 * Nível 2 (soft): fundos de etiquetas/badges.
 * Nível 3 (ink):  texto legível sobre o fundo suave.
 */
export const PALETTE = {
  pink: { label: 'Rosa', base: '#F47B9C', soft: '#FDEDF1', ink: '#8E3A52' },
  coral: { label: 'Coral', base: '#F2855E', soft: '#FDF0EA', ink: '#8C4425' },
  amber: { label: 'Âmbar', base: '#F2AE49', soft: '#FDF5E6', ink: '#7E5510' },
  yellow: { label: 'Amarelo', base: '#F7D560', soft: '#FEFAEA', ink: '#6F5C10' },
  leaf: { label: 'Verde-folha', base: '#82D986', soft: '#EEFBEF', ink: '#2F6B33' },
  mint: { label: 'Menta', base: '#5CD6B9', soft: '#EAFBF6', ink: '#1F6B58' },
  sky: { label: 'Azul-céu', base: '#6EB5F7', soft: '#EDF5FE', ink: '#255C8C' },
  lavender: { label: 'Lavanda', base: '#B48CF2', soft: '#F4EEFE', ink: '#553088' },
  olive: { label: 'Verde-oliva', base: '#A8C973', soft: '#F4F8EC', ink: '#4F6329' },
  gray: { label: 'Cinza', base: '#BDBDBD', soft: '#F3F3F2', ink: '#575552' },
};

export const COLOR_KEYS = Object.keys(PALETTE);

export const paletteOf = (key) => PALETTE[key] ?? PALETTE.gray;

export const TASK_STATUS_LABELS = {
  BACKLOG: 'Backlog',
  TODO: 'A fazer',
  IN_PROGRESS: 'Em andamento',
  DONE: 'Concluído',
};

export const KANBAN_COLUMNS = [
  { key: 'BACKLOG', label: 'Backlog' },
  { key: 'TODO', label: 'A fazer' },
  { key: 'IN_PROGRESS', label: 'Em andamento' },
  { key: 'DONE', label: 'Concluído' },
];

export const TASK_PRIORITY_LABELS = {
  NONE: 'Sem prioridade',
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta',
};

export const TASK_PRIORITY_COLORS = {
  NONE: 'gray',
  LOW: 'sky',
  MEDIUM: 'amber',
  HIGH: 'coral',
};

export const RECURRENCE_LABELS = {
  NONE: 'Não se repete',
  DAILY: 'Diariamente',
  WEEKLY: 'Semanalmente',
  MONTHLY: 'Mensalmente',
  YEARLY: 'Anualmente',
};

export const WEEKDAYS = [
  { value: 1, label: 'Seg' },
  { value: 2, label: 'Ter' },
  { value: 3, label: 'Qua' },
  { value: 4, label: 'Qui' },
  { value: 5, label: 'Sex' },
  { value: 6, label: 'Sáb' },
  { value: 7, label: 'Dom' },
];
