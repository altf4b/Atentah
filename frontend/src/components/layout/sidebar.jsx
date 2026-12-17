import { CalendarDays, FolderKanban, House, Repeat, Target, Timer } from "lucide-react";
import { NavLink } from "react-router";
 
const links = [
  { to: "/", label: "Início", icon: House },
  { to: "/projetos", label: "Projetos", icon: FolderKanban },
  { to: "/calendario", label: "Calendário", icon: CalendarDays },
  { to: "/rotinas", label: "Rotinas", icon: Repeat },
  { to: "/objetivos", label: "Objetivos", icon: Target },
  { to: "/foco", label: "Foco", icon: Timer },
];

export default function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`${open ? "block" : "hidden"} w-full border-b border-line bg-card p-4 md:block md:w-56 md:border-r md:border-b-0`}>
      <nav className="space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                isActive ? "bg-main font-medium text-ink" : "text-muted hover:bg-main"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}