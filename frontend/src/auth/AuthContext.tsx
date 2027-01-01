import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
export interface AuthUser { id:number; email:string; full_name:string; role:string; centre_id?:string; }
interface AuthContextValue { user:AuthUser|null; loading:boolean; login:(user:AuthUser)=>void; logout:()=>void; }
const AuthContext = createContext<AuthContextValue>({user:null,loading:true,login:()=>{},logout:()=>{}});
export const AuthProvider:React.FC<{children:ReactNode}> = ({children}) => {
 const [user,setUser]=useState<AuthUser|null>(null);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{try { const saved=localStorage.getItem("skillguard_user"); if(saved) setUser(JSON.parse(saved)); } catch {localStorage.removeItem("skillguard_user");} finally {setLoading(false);} },[]);
 const login=(u:AuthUser)=>{setUser(u);localStorage.setItem("skillguard_user",JSON.stringify(u));};
 const logout=()=>{setUser(null);localStorage.removeItem("skillguard_user");};
 return <AuthContext.Provider value={{user,loading,login,logout}}>{children}</AuthContext.Provider>;
};
export const useAuth=()=>useContext(AuthContext);
