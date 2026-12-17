import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Calendar from "./pages/Calendar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Focus from "./pages/Focus.jsx";
import Login from "./pages/Login.jsx";
import Objectives from "./pages/Objectives.jsx";
import Projects from "./pages/Projects.jsx";
import ProjectDetails from "./pages/ProjectDetails.jsx";
import Register from "./pages/Register.jsx";
import Routines from "./pages/Routines.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";
import { GuestRoute, PrivateRoute } from "./components/layout/RouteGuards.jsx";
import AuthProvider from "./contexts/AuthProvider.jsx";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<main className="flex min-h-screen items-center justify-center p-4"><Login /></main>} />
            <Route path="/cadastro" element={<main className="flex min-h-screen items-center justify-center p-4"><Register /></main>} />
          </Route>

          <Route element={<PrivateRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/projetos" element={<Projects />} />
              <Route path="/projetos/:id" element={<ProjectDetails />} />
              <Route path="/calendario" element={<Calendar />} />
              <Route path="/rotinas" element={<Routines />} />
              <Route path="/objetivos" element={<Objectives />} />
              <Route path="/foco" element={<Focus />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;