/* src/components/dashboard/Dashboard.tsx - Main dashboard page */
import React, { useEffect, useState } from "react"
import Sidebar from "../../components/layout/Sidebar"
import DashboardStats from "../dashboard/DashboardStats"
import DashboardCharts from "../dashboard/DashboardCharts"
import { useAuth } from "../auth/AuthContext"

export interface DashboardProps {
  centreId?: string
}

export default function Dashboard({ centreId }: DashboardProps) {
  const [currentPage, setCurrentPage] = useState("/")
  const [isCollapsed, setIsCollapsed] = useState(false)
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-navbar">
        <div className="flex h-full items-center justify-center p-4">
          <span className="text-foreground">Loading...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-navbar">
        <p className="text-red-600">Access denied. Please login.</p>
      </div>
    )
  }

  // Fetch dashboard stats if centreId provided
  const [stats, setStats] = useState(null>
  useEffect(() => {
    if (centreId) {
      // In production, this would be an API call
      // fetch(`/api/dashboard/stats/${centreId}`)
      //   .then(r => r.json())
      //   .then(setStats)
    }
  }, [centreId])

  return (
    <div className="min-h-screen">
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        role={user.role}
      />

      <main className="flex-1 ml-64 p-6 overflow-y-auto">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">
            {centreId ? "Dashboard" : "Welcome to SKILLGUARD AI"}
          </h1>
          <p className="text-muted/60">
            {centreId ? `Training Centre Dashboard` : "Main monitoring dashboard"}
          </p>
        </header>

        {centreId && stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <DashboardStats centreName={user.full_name} />
            <DashboardCharts centreName={user.full_name} />
          </div>
        ) : (
          <p className="text-muted">Select a training centre to view dashboard statistics</p>
        )}

        <footer className="mt-10 text-sm text-muted/60">
          SKILLGUARD AI • Version 1.0.0
        </footer>
      </main>
    </div>
  )
}