"use client";

/**
 * Contexto global de usuario.
 *
 * Carga el usuario de la sesión (GET /api/auth/me) una sola vez y lo expone
 * a toda la aplicación. Cualquier componente puede leerlo con useUser():
 *
 *   const { user, refresh, logout } = useUser();
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface UserContextValue {
  user: SessionUser | null;
  /** true mientras se comprueba la sesión inicial */
  loading: boolean;
  /** vuelve a pedir la sesión al servidor (tras login/registro) */
  refresh: () => Promise<void>;
  /** cierra la sesión y limpia el estado */
  logout: () => Promise<void>;
}

const UserContext = createContext<UserContextValue>({
  user: null,
  loading: true,
  refresh: async () => {},
  logout: async () => {},
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <UserContext.Provider value={{ user, loading, refresh, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
