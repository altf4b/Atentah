import { useEffect, useState } from "react";
import Button from "../components/common/Button.jsx";
import RoutineCard from "../components/routines/RoutineCard.jsx";
import RoutineForm from "../components/routines/RoutineForm.jsx";
import * as service from "../services/routineService.js";

export default function Routines() {
  const [routines, setRoutines] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    service.listRoutines()
      .then((res) => setRoutines(res.data))
      .catch((err) => setError(err.message));
  }, [version]);

  async function run(action) {
    setError("");
    try {
      await action();
      setEditing(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Rotinas</h1>
        <Button onClick={() => setEditing({})}>Nova rotina</Button>
      </div>
      {error && <p role="alert" className="text-coral-dark">{error}</p>}
      {editing && (
        <RoutineForm key={editing.id || "new"} routine={editing} onCancel={() => setEditing(null)}
          onSave={(data) => run(() => editing.id ? service.updateRoutine(editing.id, data) : service.createRoutine(data))} />
      )}
      {!routines && !error && <p>Carregando...</p>}
      {routines?.length === 0 && <p className="text-muted">Nenhuma rotina ainda.</p>}
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        {routines?.map((routine) => (
          <RoutineCard key={routine.id} routine={routine}
            onEdit={() => setEditing(routine)}
            onComplete={(itemId, done) => run(() => service.completeItem(itemId, routine.today, done))}
            onToggle={() => run(() => service.updateRoutine(routine.id, { ...routine, isActive: !routine.isActive }))}
            onDelete={() => window.confirm(`Excluir a rotina "${routine.name}"?`) && run(() => service.deleteRoutine(routine.id))} />
        ))}
      </div>
    </div>
  );
}