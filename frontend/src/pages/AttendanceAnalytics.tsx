/* src/pages/AttendanceAnalytics.tsx - Attendance analytics page */
import React, { useState, useEffect } from "react"
import { useAuth } from "../auth/AuthContext"
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts"

export default function AttendanceAnalytics() {
  const { user } = useAuth()
  const [centres, setCentres] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In production, fetch from API
    const demoCentres = [
      {
        id: "1",
        name: "Government Industrial Training Centre",
        code: "GITC-001",
        attendanceRecords: [
          { week: "Week 1", actual: 28, expected: 30 },
          { week: "Week 2", actual: 32, expected: 30 },
          { week: "Week 3", actual: 25, expected: 30 },
          { week: "Week 4", actual: 29, expected: 30 },
        ],
      },
      {
        id: "2",
        name: "Community Skills Training Centre",
        code: "CSTC-002",
        attendanceRecords: [
          { week: "Week 1", actual: 15, expected: 20 },
          { week: "Week 2", actual: 18, expected: 20 },
          { week: "Week 3", actual: 16, expected: 20 },
          { week: "Week 4", actual: 17, expected: 20 },
        ],
      },
    ]
    setCentres(demoCentres)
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
            Attendance Analytics
          </h1>
        </div>
      </nav>

      <main className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Centres selector */}
          <div className="bg-card p-4 rounded-xl border border-border">
            <h3 className="text-semibold mb-3">Select Centre</h3>
            <select className="w-full px-3 py-2 rounded-xl border border-border focus:ring-2 focus:ring-primary focus-ring-opacity-40">
              <option value="">All Centres</option>
              {centres.map((centre) => (
                <option key={centre.id} value={centre.id}>
                  {centre.name}
                </option>
              ))}
            </select>
          </div>

          {/* Attendance comparison chart */}
          <div className="bg-card p-6 rounded-xl border border-border h-full">
            <h3 className="text-lg font-bold mb-4">Attendance Comparison</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={centres[0]?.attendanceRecords || []}>
                <XAxis dataKey="week" stroke="#8884d8" />
                <YAxis stroke="#8884d8" />
                <Tooltip />
                <Legend verticalLabel="false" height={36} />
                <Bar dataKey="actual" stroke="#0d9488" fill="#0d9488" name="Actual" />
                <Bar dataKey="expected" stroke="#8b5cf6" fill="#8b5cf6" name="Expected" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {centres.map((centre) => (
            <div
              key={centre.id}
              className="bg-card p-4 rounded-xl border border-border"
            >
              <h4 className="text-semibold mb-3">{centre.name}</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {centre.attendanceRecords.map((record, i) => (
                  <div key={i}>
                    <span className="block">{record.week}</span>
                    <div className="flex justify-between">
                      <span className="text-foreground">Actual: {record.actual}</span>
                      <span className="text-muted">Expected: {record.expected}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}