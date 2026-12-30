/* src/pages/Reports.tsx - Reports page */
import React, { useState, useEffect } from "react"
import { useAuth } from "../auth/AuthContext"
import { Button } from "lucide-react"

export default function ReportsPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In production, fetch from API
    const demoReports = [
      {
        id: "1",
        title: "Monthly Attendance Report - January 2024",
        centre: "Government Industrial Training Centre",
        date: "Jan 31, 2024",
        format: "PDF",
        downloads: 45,
      },
      {
        id: "2",
        title: "Infrastructure Compliance Report - Q1 2024",
        centre: "Community Skills Training Centre",
        date: "Mar 31, 2024",
        format: "CSV",
        downloads: 23,
      },
    ]
    setReports(demoReports)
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

  return (
    <div className="min-h-screen">
      <nav className="bg-navbar min-h-screen">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold text-foreground">
            Reports
          </h1>
        </div>
      </nav>

      <main className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Report cards */}
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-card p-4 rounded-xl border border-border d-flex flex-col h-full"
            >
              <div className="flex items-between justify-between mb-3">
                <h4 className="text-semibold text-foreground">
                  {report.title}
                </h4>
                <span className="text-xs text-muted">
                  {report.date}
                </span>
              </div>
              <p className="text-xs text-muted/60 mb-3">
                {report.centre}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted">
                  Format: {report.format}
                </span>
                <span className="text-primary cursor-pointer">
                  Download
                </span>
              </div>
              <p className="text-xs text-muted">
                {report.downloads} downloads
              </p>
            </div>
          ))}
        </div>

        {/* Report generation form */}
        <div className="bg-card p-4 rounded-xl border border-border">
          <h3 className="text-semibold mb-3">Generate New Report</h3>
          <select className="w-full px-3 py-2 rounded-xl border border-border mb-3">
            <option value="pdf">PDF Report</option>
            <option value="csv">CSV Report</option>
          </select>
          <select className="w-full px-3 py-2 rounded-xl border border-border mb-3">
            <option value="attendance">Attendance Analysis</option>
            <option value="infrastructure">Infrastructure Compliance</option>
            <option value="full">Full Centre Report</option>
          </select>
          <button className="btn-primary w-full py-2 rounded-xl font-medium mt-3">
            Generate Report
          </button>
        </div>
      </main>
    </div>
  )
}