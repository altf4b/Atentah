import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import Spinner from './ui/Spinner.jsx';

/** Login e cadastro não fazem sentido para quem já está autenticado. */
export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <Spinner fullScreen label="Verificando sua sessão…" />;
  if (isAuthenticated) return <Navigate to="/inicio" replace />;

  return children;
}
