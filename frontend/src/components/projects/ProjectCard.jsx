import Button from "../common/Button.jsx";
import Card from "../common/Card.jsx";
import { colors, icons } from "./projectOptions.js";
import { Link } from "react-router";

export default function ProjectCard({ project, onEdit, onArchive, onDelete }) {
  const { Icon } = icons[project.icon] || icons.folder;
  const color = colors[project.color] || colors.sky;
  const progress = project.taskCount
  ? Math.round((project.doneCount / project.taskCount) * 100)
  : 0;

  return (
    <Card className="flex flex-col gap-3">
      <span className={`w-fit rounded-lg p-2 ${color.style}`}>
        <Icon size={20} />
      </span>
      <h2 className="text-xl break-words">
        <Link to={`/projetos/${project.id}`} className="hover:underline">{project.name}</Link>
      </h2>
      <p className="flex-1 text-sm break-words text-muted">{project.description}</p>
      <div>
        <p className="mb-1 text-xs text-muted">
          {project.doneCount} de {project.taskCount} tarefas concluídas ({progress}%)
        </p>
          <progress value={progress} max="100" className="h-2 w-full accent-ink"
            aria-label={`Progresso de ${project.name}`} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onEdit}>Editar</Button>
        <Button variant="secondary" onClick={onArchive}>
          {project.isArchived ? "Restaurar" : "Arquivar"}
        </Button>
        <Button variant="secondary" onClick={onDelete}>Excluir</Button>
      </div>
    </Card>
  );
}
