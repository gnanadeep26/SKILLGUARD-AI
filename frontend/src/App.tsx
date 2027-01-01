import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import { useAuth } from "./auth/AuthContext";
import Dashboard from "./components/dashboard/Dashboard";
import CentreList from "./pages/CentreList";
import VideoMonitoring from "./pages/VideoMonitoring";
import AttendanceAnalytics from "./pages/AttendanceAnalytics";
import InfrastructureCompliance from "./pages/InfrastructureCompliance";
import AlertsPage from "./pages/Alerts";
import ReportsPage from "./pages/Reports";
import UserManagement from "./pages/UserManagement";
import LoginPage from "./pages/Login";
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
