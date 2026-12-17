import { useState } from "react";

const levels = ["bg-line", "bg-leaf-light", "bg-leaf/60", "bg-leaf", "bg-leaf-dark"];
const level = (count) => (count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4);
const format = (date) => date.split("-").reverse().join("/");
const month = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR", { month: "short" });

export default function Heatmap({ days }) {
  const [selected, setSelected] = useState(null);

  // Completa o início para a primeira coluna começar no domingo
  const blanks = new Date(`${days[0].date}T12:00:00`).getDay();
  const cells = [...Array(blanks).fill(null), ...days];
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <div>
      <div className="flex gap-1 overflow-x-auto pb-2">
        <div className="grid grid-rows-8 gap-1 text-[10px] leading-3 text-muted">
          {["", "", "Seg", "", "Qua", "", "Sex", ""].map((label, i) => (
            <span key={i} className="h-3">{label}</span>
          ))}
        </div>
        {weeks.map((week, i) => {
          const first = week.find((d) => d?.date.endsWith("-01"));
          return (
            <div key={i} className="grid grid-rows-8 gap-1">
              <span className="h-3 w-3 text-[10px] leading-3 whitespace-nowrap text-muted">
                {first && month(first.date)}
              </span>
              {week.map((day, j) =>
                day ? (
                  <button key={day.date} onClick={() => setSelected(day)}
                    title={`${format(day.date)}: ${day.count} atividades`}
                    aria-label={`${format(day.date)}: ${day.count} atividades`}
                    className={`h-3 w-3 rounded-sm ${levels[level(day.count)]}`} />
                ) : <span key={j} className="h-3 w-3" />
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted">
        {selected ? `${format(selected.date)}: ${selected.count} atividades` : "Clique em um dia para ver o total."}
      </p>
    </div>
  );
}