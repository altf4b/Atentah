import Button from "../common/Button.jsx";
import Card from "../common/Card.jsx";
import Input from "../common/Input.jsx";
import { colors, icons } from "./projectOptions.js";

const field = "mt-1 w-full rounded-lg border border-line bg-card px-3 py-2";

export default function ProjectForm({ project, onSave, onCancel }) {
  function handleSubmit(event) {
    event.preventDefault();
    onSave(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <Card className="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Nome" name="name" defaultValue={project.name} maxLength={100} required />
        <Input label="Descrição" name="description" defaultValue={project.description} maxLength={1000} />
        <label className="block text-sm font-medium">
          Cor
          <select name="color" defaultValue={project.color || "sky"} className={field}>
            {Object.entries(colors).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Ícone
          <select name="icon" defaultValue={project.icon || "folder"} className={field}>
            {Object.entries(icons).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <Button type="submit">Salvar</Button>
          <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        </div>
      </form>
    </Card>
  );
}