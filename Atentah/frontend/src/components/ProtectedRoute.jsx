import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import Spinner from './ui/Spinner.jsx';

/**
 * Bloqueia rotas privadas.
 * Enquanto a sessão está sendo verificada (GET /auth/me) mostramos um estado
 * de carregamento — assim a página protegida nunca aparece antes da hora,
 * nem há redirecionamento indevido ao atualizar a página.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner fullScreen label="Verificando sua sessão…" />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
