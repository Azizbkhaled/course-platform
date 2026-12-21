import { createContext, useContext, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // start with the user saved in the browser (if any), so a page reload keeps you logged in
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));

  // save the token + user after login or signup
  const saveSession = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    return saveSession(res.data);
  };

  const signup = async (form) => {
    const res = await api.post("/auth/signup", form);
    return saveSession(res.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// shortcuts used by the pages
export const useAuth = () => useContext(AuthContext);
export const dashboardPath = (user) => (user?.role === "enseignant" ? "/enseignant" : "/etudiant");
