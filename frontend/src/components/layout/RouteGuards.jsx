import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";

export function PrivateRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8">Carregando...</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8">Carregando...</p>;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}