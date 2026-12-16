import { useId } from "react";

function Input({ label, error, ...props }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        className="w-full rounded-lg border border-line bg-card px-3 py-2 text-sm focus:outline-2 focus:outline-ink"
        {...props}
      />
      {error && <p className="mt-1 text-sm text-coral-dark">{error}</p>}
    </div>
  );
}

export default Input;