import { useState } from "react";
import { Outlet } from "react-router";
import Sidebar from "./sidebar.jsx";
import Topbar from "./topbar.jsx";
import FocusProvider from "../../contexts/FocusProvider.jsx";
import FocusWidget from "../focus/FocusWidget.jsx";

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
<FocusProvider>
  return (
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
  );
</FocusProvider>
}