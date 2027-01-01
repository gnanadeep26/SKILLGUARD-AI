import React,{useState} from "react";
import {useNavigate} from "react-router-dom";
import {useAuth,AuthUser} from "../auth/AuthContext";
const API_URL=(import.meta.env.VITE_API_URL||"").replace(/\/$/,"");
export default function LoginPage(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const [error,setError]=useState(""); const [submitting,setSubmitting]=useState(false);
 const {login}=useAuth(); const navigate=useNavigate();
 const handleLogin=async(e:React.FormEvent)=>{e.preventDefault();setError("");setSubmitting(true);
 try {const body=new URLSearchParams({email,password});const response=await fetch(API_URL+"/auth/login",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});
 const data=await response.json();if(!response.ok) throw new Error(data.detail||"Login failed");
 login({id:data.user_id,email:data.email,full_name:data.full_name||data.email,role:data.role||"user",centre_id:data.centre_id});navigate("/");
 } catch(err){setError(err instanceof Error?err.message:"Unable to sign in");} finally {setSubmitting(false);}
 };
 return <div className="max-w-md mx-auto mt-16 bg-card p-8 rounded-xl border border-border text-center">
 <h2 className="text-2xl font-bold mb-6 text-foreground">SKILLGUARD AI Login</h2>
 <form onSubmit={handleLogin} className="space-y-4 text-left">
 <label className="block text-sm font-medium">Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required className="w-full px-4 py-3 rounded-xl border border-border" /></label>
 <label className="block text-sm font-medium">Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required className="w-full px-4 py-3 rounded-xl border border-border" /></label>
 {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
 <button type="submit" disabled={submitting} className="w-full btn-primary py-3 rounded-xl font-medium">{submitting?"Signing in...":"Sign In"}</button>
 </form></div>;
}
