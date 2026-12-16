const variants = {
  primary: "bg-ink text-card hover:opacity-90",
  secondary: "border border-line bg-card text-ink hover:bg-main",
};

function Button({ variant = "primary", type = "button", className = "", ...props }) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export default Button;