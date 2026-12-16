import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Calendar from "./pages/Calendar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Focus from "./pages/Focus.jsx";
import Login from "./pages/Login.jsx";
import Objectives from "./pages/Objectives.jsx";
import Projects from "./pages/Projects.jsx";
import Register from "./pages/Register.jsx";
import Routines from "./pages/Routines.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<main className="p-8"><Login /></main>} />
        <Route path="/cadastro" element={<main className="p-8"><Register /></main>} />

        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/projetos" element={<Projects />} />
          <Route path="/calendario" element={<Calendar />} />
          <Route path="/rotinas" element={<Routines />} />
          <Route path="/objetivos" element={<Objectives />} />
          <Route path="/foco" element={<Focus />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;