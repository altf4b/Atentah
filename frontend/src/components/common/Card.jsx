function Card({ className = "", ...props }) {
  return (
    <div
      className={`rounded-xl border border-line bg-card p-6 ${className}`}
      {...props}
    />
  );
}

export default Card;