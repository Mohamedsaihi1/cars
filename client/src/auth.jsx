import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api, getToken, setToken } from "./api.js";

export const isAdmin = (user) => user?.role === "admin";

const AuthContext = createContext(null);

// Holds the logged-in user. On load, a saved token is checked with GET /api/auth/me.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!getToken());

  useEffect(() => {
    if (getToken()) {
      api.get("/api/auth/me")
        .then((data) => setUser(data.user))
        .catch(() => {}) // a 401 already cleared the token in api.js; a network error keeps it
        .finally(() => setReady(true));
    }
    const onLogout = () => setUser(null);
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  const saveSession = (data) => {
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const value = {
    user,
    ready,
    login: async (email, password) => saveSession(await api.post("/api/auth/login", { email, password })),
    register: async (name, email, password) =>
      saveSession(await api.post("/api/auth/register", { name, email, password })),
    logout: () => {
      setToken(null);
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// Wraps a page that needs a login; sends visitors to /login and back afterwards.
export function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="container page"><p className="empty">Chargement…</p></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
