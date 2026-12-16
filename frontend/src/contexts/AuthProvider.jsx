import { useEffect, useState } from "react";
import * as authService from "../services/authService.js";
import { AuthContext } from "./authContext.js";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ao abrir o site, verifica se já existe uma sessão
  useEffect(() => {
    authService
      .getMe()
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(data) {
    const res = await authService.login(data);
    setUser(res.data);
  }

  async function register(data) {
    const res = await authService.register(data);
    setUser(res.data);
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}