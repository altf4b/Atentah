/**
 * Chaves da paleta de cores do Atentah (nível 1).
 * Guardamos a CHAVE ("sky") no banco, não o hexadecimal — assim a interface
 * escolhe o tom certo para fundo, texto e borda sem repetir código.
 */
export const COLOR_KEYS = [
  'pink',
  'coral',
  'amber',
  'yellow',
  'leaf',
  'mint',
  'sky',
  'lavender',
  'olive',
  'gray',
];

export const TASK_STATUSES = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'DONE'];
export const TASK_PRIORITIES = ['NONE', 'LOW', 'MEDIUM', 'HIGH'];
export const RECURRENCE_TYPES = ['NONE', 'DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'];
