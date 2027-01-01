import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./frontend/src/index.css";
import { useAuth } from "./frontend/src/auth/AuthContext";
import Dashboard from "./frontend/src/components/dashboard/Dashboard";
import CentreList from "./frontend/src/pages/CentreList";
import VideoMonitoring from "./frontend/src/pages/VideoMonitoring";
import AttendanceAnalytics from "./frontend/src/pages/AttendanceAnalytics";
import InfrastructureCompliance from "./frontend/src/pages/InfrastructureCompliance";
import AlertsPage from "./frontend/src/pages/Alerts";
import ReportsPage from "./frontend/src/pages/Reports";
import UserManagement from "./frontend/src/pages/UserManagement";
import LoginPage from "./frontend/src/pages/Login";

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center">Loading...</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}
export default function App() {
  const { user } = useAuth();
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
    <Route path="/" element={<Protected><Dashboard centreId={user?.centre_id} /></Protected>} />
    <Route path="/centres" element={<Protected><CentreList /></Protected>} />
    <Route path="/videos" element={<Protected><VideoMonitoring /></Protected>} />
    <Route path="/attendance" element={<Protected><AttendanceAnalytics /></Protected>} />
    <Route path="/infrastructure" element={<Protected><InfrastructureCompliance /></Protected>} />
    <Route path="/alerts" element={<Protected><AlertsPage /></Protected>} />
    <Route path="/reports" element={<Protected><ReportsPage /></Protected>} />
    <Route path="/users" element={<Protected><UserManagement /></Protected>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
