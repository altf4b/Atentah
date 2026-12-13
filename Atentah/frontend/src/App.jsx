import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/PublicOnlyRoute.jsx';
import ToastViewport from './components/ToastViewport.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetails from './pages/ProjectDetails.jsx';
import Calendar from './pages/Calendar.jsx';
import Focus from './pages/Focus.jsx';
import NotFound from './pages/NotFound.jsx';

/**
 * Mapa de rotas do Atentah.
 * Fase 2: autenticação, projetos/tarefas, calendário e dashboard.
 * Fase 3: módulo de Foco (Pomodoro + sons ambientes + notificações).
 * Rotinas e Objetivos não fazem parte do escopo aprovado.
 */
export default function App() {
  return (
    <>
      <Routes>
        {/* Rotas públicas (redirecionam se já houver sessão) */}
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/cadastro"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        {/* Rotas privadas */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/inicio" element={<Dashboard />} />
            <Route path="/projetos" element={<Projects />} />
            <Route path="/projetos/:id" element={<ProjectDetails />} />
            <Route path="/calendario" element={<Calendar />} />
            <Route path="/foco" element={<Focus />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/inicio" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <ToastViewport />
    </>
  );
}
