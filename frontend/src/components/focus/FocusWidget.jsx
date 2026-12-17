import { Link } from "react-router";
import { useFocus } from "../../contexts/focusContext.js";
import Button from "../common/Button.jsx";

export default function FocusWidget() {
  const { running, clock, message, pause, setMessage } = useFocus();
  if (!running && !message) return null;

  return (
    <div className="fixed right-4 bottom-4 flex max-w-xs items-center gap-3 rounded-xl border border-line bg-card p-3">
      <Link to="/foco" className="text-sm underline" role="status">{message || `Foco · ${clock}`}</Link>
      <Button variant="secondary" onClick={message ? () => setMessage("") : pause}>
        {message ? "OK" : "Pausar"}
      </Button>
    </div>
  );
}