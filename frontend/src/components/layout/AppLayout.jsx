import { useState } from "react";
import { Outlet } from "react-router";
import FocusProvider from "../../contexts/FocusProvider.jsx";
import FocusWidget from "../focus/FocusWidget.jsx";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <FocusProvider>
      <div className="flex min-h-screen flex-col">
        <Topbar onMenuClick={() => setMenuOpen(!menuOpen)} />
        <div className="flex flex-1 flex-col md:flex-row">
          <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
          <main className="flex-1 p-6 md:p-8">
            <Outlet />
          </main>
        </div>
        <FocusWidget />
      </div>
    </FocusProvider>
  );
}