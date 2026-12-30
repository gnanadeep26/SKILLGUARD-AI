/* src/pages/Alerts.tsx - Alerts management page */
import React, { useState, useEffect } from "react"
import { useAuth } from "../auth/AuthContext"

export default function AlertsPage() {
  const { user } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In production, fetch from API
    const demoAlerts = [
      {
        id: "1",
        type: "attendance",
        severity: "warning",
        title: "Low Attendance Detected",
        message: "Attendance at Government Industrial Training Centre is below 70%",
        created: "2 hours ago",
        resolved: false,
      },
      {
        id: "2",
        type: "infrastructure",
        severity: "critical",
        title: "Equipment Missing",
        message: "2 chairs and 1 projector missing from Room A",
        created: "Yesterday",
        resolved: false,
      },
      {
        id: "3",
        type: "compliance",
        severity: "info",
        title: "Weekly Inspection Scheduled",
        message: "Infrastructure inspection scheduled for Friday",
        created: "3 days ago",
        resolved: true,
      },
    ]
    setAlerts(demoAlerts)
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-navbar">
        <div className="flex h-full items-center justify-center p-4">
          <span className="text-foreground">Loading...</span>
        </div>
      </div>
    )
  }

  const resolvedAlerts = alerts.filter((a) => a.resolved)
  const unresolvedAlerts = alerts.filter((a) => !a.resolved)

  return (
    <div className="min-h-screen">
      <nav className="bg-navbar min-h-screen">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold text-foreground">
            Alerts Management
          </h1>
        </div>
      </nav>

      <main className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="bg-card p-4 rounded-xl border border-border">
            <h3 className="text-semibold mb-3">Unresolved ({unresolvedAlerts.length})</h3>
            {unresolvedAlerts.length === 0 ? (
              <p className="text-muted">No unresolved alerts</p>
            ) : (
              <ul className="space-y-2">
                {unresolvedAlerts.map((alert) => (
                  <li
                    key={alert.id}
                    className="flex items-start gap-3 p-2 rounded border border-warning/30"
                  >
                    <div className="w-2 h-2 rounded-full bg-warning mt-1"></div>
                    <div>
                      <p className="font-medium text-foreground">{alert.title}</p>
                      <p className="text-xs text-muted/60">{alert.message}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-card p-4 rounded-xl border border-border">
            <h3 className="text-semibold mb-3">Resolved ({resolvedAlerts.length})</h3>
            {resolvedAlerts.length === 0 ? (
              <p className="text-muted">No resolved alerts</p>
            ) : (
              <ul className="space-y-2">
                {resolvedAlerts.map((alert) => (
                  <li
                    key={alert.id}
                    className="flex items-start gap-3 p-2 rounded border border-success/30"
                  >
                    <div className="w-2 h-2 rounded-full bg-success mt-1"></div>
                    <div>
                      <p className="font-medium text-foreground">{alert.title}</p>
                      <p className="text-xs text-muted/60">{alert.message}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="bg-card p-4 rounded-xl border border-border">
          <h3 className="text-semibold mb-3">Add New Alert</h3>
          <select className="w-full px-3 py-2 rounded-xl border border-border mb-3">
            <option value="attendance">Attendance</option>
            <option value="infrastructure">Infrastructure</option>
            <option value="compliance">Compliance</option>
          </select>
          <select className="w-full px-3 py-2 rounded-xl border border-border mb-3">
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
          <input
            type="text"
            placeholder="Alert title"
            className="w-full px-3 py-2 rounded-xl border border-border mb-3"
          />
          <textarea
            rows={2}
            placeholder="Alert message"
            className="w-full px-3 py-2 rounded-xl border border-border mb-3"
          ></textarea>
          <button className="btn-primary w-full py-2 rounded-xl font-medium">
            Create Alert
          </button>
        </div>
      </main>
    </div>
  )
}