/* src/components/dashboard/DashboardCharts.tsx - Interactive charts */
import React from "react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

/* Demo attendance data */
const attendanceData = [
  { name: "Week 1", actual: 28, expected: 30 },
  { name: "Week 2", actual: 32, expected: 30 },
  { name: "Week 3", actual: 25, expected: 30 },
  { name: "Week 4", actual: 29, expected: 30 },
]

/* Demo infrastructure data */
const infraData = [
  { name: "Rooms", available: 12, total: 12 },
  { name: "Equipment", available: 18, total: 20 },
  { name: "Facilities", available: 5, total: 5 },
]

export interface DashboardChartsProps {
  centreName: string
}

export default function DashboardCharts({ centreName }: DashboardChartsProps) {
  return (
    <div className="grid gap-6">
      {/* Attendance trend chart */}
      <div className="bg-card p-6 rounded-xl border border-border">
        <h3 className="text-lg font-bold mb-4">Attendance Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={attendanceData}>
            <XAxis dataKey="name" stroke="#8884d8" />
            <YAxis stroke="#8884d8" />
            <Tooltip />
            <Legend verticalLabel="false" height={36} />
            <Area
              dataKey="actual"
              stroke="#0d9488"
              fill="#0d9488"
              fillOpacity={0.3}
              type="monotone"
            />
            <Area
              dataKey="expected"
              stroke="#8b5cf6"
              fill="#8b5cf6"
              fillOpacity={0.3}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Infrastructure compliance pie chart */}
      <div className="bg-card p-6 rounded-xl border border-border">
        <h3 className="text-lg font-bold mb-4">Infrastructure Compliance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart data={infraData}>
            <Pie
              dataKey="available"
              outerRadius={80}
              fill="#10b981"
              label={({ label, value }) => (
                <Cell>
                  <g>
                    <text x={0} y={15} fill="#64748b" fontSize={12}>
                      {label}: {value}%</text>
                  </g>
                </Cell>
              )}
            />
            <Pie
              dataKey="unavailable"
              outerRadius={80}
              fill="#64748b"
              label={({ label, value }) => (
                <Cell>
                  <g>
                    <text x={0} y={15} fill="#64748b" fontSize={12}>
                      {label}: {value}%</text>
                  </g>
                </Cell>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}