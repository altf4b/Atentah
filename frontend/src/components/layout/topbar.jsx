import { Bell, LogOut, Menu, Search, Settings, Timer } from "lucide-react";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
 
const iconStyle = "rounded-lg p-2 hover:bg-main disabled:opacity-40";

export default function Topbar({ onMenuClick }) {
  const { logout } = useAuth();
  return (
    <header className="flex items-center justify-between border-b border-line bg-card px-4 py-3">
      <div className="flex items-center gap-2">
        <button className={`${iconStyle} md:hidden`} onClick={onMenuClick} aria-label="Abrir menu">
          <Menu size={20} />
        </button>
        <Link to="/" className="font-heading text-2xl">Atentah</Link>
      </div>

      <div className="flex items-center gap-1">
        <button className={iconStyle} disabled aria-label="Buscar">
          <Search size={20} />
        </button>
        <Link to="/foco" className={iconStyle} aria-label="Foco">
          <Timer size={20} />
        </Link>
        <button className={iconStyle} disabled aria-label="Notificações">
          <Bell size={20} />
        </button>
        <button className={iconStyle} disabled aria-label="Configurações">
          <Settings size={20} />
        </button>
        <button className={iconStyle} onClick={() => logout().catch(() => alert("Não foi possível sair."))} aria-label="Sair">
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}