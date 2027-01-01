import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../layout/Sidebar";
import DashboardStats from "./DashboardStats";
import DashboardCharts from "./DashboardCharts";
import { useAuth } from "../../auth/AuthContext";

export interface DashboardProps { centreId?: string }

export default function Dashboard({ centreId }: DashboardProps) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [stats, setStats] = useState<unknown>(null);

  useEffect(() => {
    if (!centreId) { setStats(null); return; }
    const api = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
    const token = localStorage.getItem("skillguard_token");
    fetch(`${api}/dashboard/stats/${centreId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }).then(r => r.ok ? r.json() : Promise.reject(new Error("Unable to load dashboard")))
      .then(setStats).catch(() => setStats(null));
  }, [centreId]);

  if (loading) return <div className="min-h-screen grid place-items-center">Loading...</div>;
  if (!user) return <div className="min-h-screen grid place-items-center">Please sign in.</div>;

  return (
    <div className="min-h-screen">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed}
        currentPage={location.pathname} setCurrentPage={navigate} role={user.role} />
      <main className={isCollapsed ? "min-h-screen ml-20 p-6" : "min-h-screen ml-64 p-6"}>
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">{centreId ? "Dashboard" : "Welcome to SKILLGUARD AI"}</h1>
          <p className="text-muted/60">Training Centre Monitoring Dashboard</p>
        </header>
        {centreId && stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <DashboardStats centreName={user.full_name} />
            <DashboardCharts centreName={user.full_name} />
          </div>
        ) : <p className="text-muted">Select a training centre to view dashboard statistics.</p>}
        <footer className="mt-10 text-sm text-muted/60">SKILLGUARD AI • Version 1.0.0</footer>
      </main>
    </div>
  );
}