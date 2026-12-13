import { Link } from 'react-router-dom';
import { Badge, ColorDot, ProgressBar } from '../ui/Display.jsx';
import { paletteOf } from '../../utils/constants.js';

/** Cartão de projeto na listagem: nome, descrição, contagens e progresso. */
export default function ProjectCard({ project, onEdit, onArchive, onDelete }) {
  const palette = paletteOf(project.color);

  return (
    <article className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-card p-5">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <ColorDot color={project.color} size={10} />
            <h3 className="truncate font-display text-lg text-ink">{project.name}</h3>
            {project.isArchived && <Badge color="gray">arquivado</Badge>}
          </div>
          {project.description && (
            <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{project.description}</p>
          )}
        </div>
        <span className="shrink-0 text-sm font-medium" style={{ color: palette.ink }}>
          {project.progress}%
        </span>
      </header>

      <ProgressBar value={project.progress} color={project.color} />

      <dl className="grid grid-cols-4 gap-2 text-center">
        {[
          ['Backlog', project.byStatus.BACKLOG],
          ['A fazer', project.byStatus.TODO],
          ['Em andamento', project.byStatus.IN_PROGRESS],
          ['Concluído', project.byStatus.DONE],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[var(--radius-button)] border border-line bg-paper px-1 py-1.5">
            <dt className="truncate text-[10px] uppercase tracking-wide text-ink-soft">{label}</dt>
            <dd className="text-sm font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <footer className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <Link
          to={`/projetos/${project.id}`}
          className="rounded-[var(--radius-button)] bg-ink px-3 py-1.5 text-xs font-medium text-ink-inverse"
        >
          Abrir quadro
        </Link>
        <button
          type="button"
          onClick={() => onEdit(project)}
          className="rounded-[var(--radius-button)] border border-line px-3 py-1.5 text-xs text-ink hover:bg-black/5"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={() => onArchive(project)}
          className="rounded-[var(--radius-button)] border border-line px-3 py-1.5 text-xs text-ink hover:bg-black/5"
        >
          {project.isArchived ? 'Restaurar' : 'Arquivar'}
        </button>
        <button
          type="button"
          onClick={() => onDelete(project)}
          className="ml-auto text-xs text-[#8C3A30] underline underline-offset-2"
        >
          Excluir
        </button>
      </footer>
    </article>
  );
}
