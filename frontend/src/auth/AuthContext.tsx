import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface AuthUser { id: number; email: string; full_name: string; role: string; centre_id?: string }
interface AuthContextValue { user: AuthUser | null; loading: boolean; login: (user: AuthUser, token: string) => void; logout: () => void }
const AuthContext = createContext<AuthContextValue>({ user: null, loading: true, login: () => undefined, logout: () => undefined });

export const AuthProvider: React.FC<{children: ReactNode}> = ({children}) => {
  const [user,setUser] = useState<AuthUser|null>(null);
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("skillguard_user");
      const token = localStorage.getItem("skillguard_token");
      if (saved && token) setUser(JSON.parse(saved) as AuthUser);
      else { localStorage.removeItem("skillguard_user"); localStorage.removeItem("skillguard_token"); }
    } catch {
      localStorage.removeItem("skillguard_user"); localStorage.removeItem("skillguard_token");
    } finally { setLoading(false); }
  }, []);
  const login = (u: AuthUser, token: string) => {
    setUser(u); localStorage.setItem("skillguard_user",JSON.stringify(u)); localStorage.setItem("skillguard_token",token);
  };
  const logout = () => {
    setUser(null); localStorage.removeItem("skillguard_user"); localStorage.removeItem("skillguard_token");
  };
  return <AuthContext.Provider value={{user,loading,login,logout}}>{children}</AuthContext.Provider>;
};
export const useAuth = () => useContext(AuthContext);
