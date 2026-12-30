/* src/components/dashboard/DashboardStats.tsx - Statistics cards */
import React from "react"
import { Alert, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts"

/* Demo data - in production this would come from API */
const statsData = [
  { name: "Courses", value: 12, color: "#0d9488" },
  { name: "Attendance Records", value: 47, color: "#8b5cf6" },
  { name: "Infra Items", value: 34, color: "#ec4899" },
  { name: "Active Alerts", value: 5, color: "#f97316" },
]

export interface DashboardStatsProps {
  centreName: string
}

export default function DashboardStats({ centreName }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Courses card */}
      <div className="bg-card p-4 rounded-xl border border-border">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-muted/60 text-sm">Courses Offered</p>
            <p className="text-2xl font-bold">{statsData[0].value}</p>
          </div>
          <div className="p-3 rounded-lg bg-secondary/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
        </div>
      </div>

      {/* Attendance Records card */}
      <div className="bg-card p-4 rounded-xl border border-border">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-muted/60 text-sm">Attendance Records</p>
            <p className="text-2xl font-bold">{statsData[1].value}</p>
          </div>
          <div className="p-3 rounded-lg bg-secondary/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
        </div>
      </div>

      {/* Infrastructure Items card */}
      <div className="bg-card p-4 rounded-xl border border-border">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-muted/60 text-sm">Infrastructure Items</p>
            <p className="text-2xl font-bold">{statsData[2].value}</p>
          </div>
          <div className="p-3 rounded-lg bg-secondary/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <path d="M12 3 v6 m5 3 h3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Active Alerts card */}
      <div className="bg-card p-4 rounded-xl border border-border">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-muted/60 text-sm">Active Alerts</p>
            <p className="text-2xl font-bold">{statsData[3].value}</p>
          </div>
          <div className="p-3 rounded-lg bg-danger/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4l3 3" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}