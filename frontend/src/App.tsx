/* src/App.tsx - Main application component */
import React from "react"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import "./index.css"
import { AuthProvider } from "./auth/AuthContext"
import Dashboard from "./components/dashboard/Dashboard"
import CentreList from "./pages/CentreList"
import VideoMonitoring from "./pages/VideoMonitoring"
import AttendanceAnalytics from "./pages/AttendanceAnalytics"
import InfrastructureCompliance from "./pages/InfrastructureCompliance"
import AlertsPage from "./pages/Alerts"
import ReportsPage from "./pages/Reports"
import UserManagement from "./pages/UserManagement"
import LoginPage from "./pages/Login"

import { useAuth } from "./auth/AuthContext"

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span>Loading...</span>
      </div>
    )
  }

  return (
    <Router>
      <AuthProvider>
        <Router inner>
          <Routes>
            {/* Public pages */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Protected pages - require authentication */}
            <Route
              path="/"
              element={
                <Dashboard 
                  centreId={user?.role === "admin" ? undefined : user.centre_id} 
                />
              }
            >
              {user?.role ? (
                <Route path="*" element={<Dashboard />} />
              ) : (
                <Route path="*" element={<LoginPage />} />
              )}
            </Route>

            <Route path="/centres" element={<CentreList />} />
            <Route path="/videos" element={<VideoMonitoring />} />
            <Route path="/attendance" element={<AttendanceAnalytics />} />
            <Route path="/infrastructure" element={<InfrastructureCompliance />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/users" element={<UserManagement />} />
          </Routes>
        </Router>
      </AuthProvider>
    </Router>
  )
}

export default App