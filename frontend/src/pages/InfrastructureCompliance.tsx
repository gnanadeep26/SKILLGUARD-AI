/* src/pages/InfrastructureCompliance.tsx - Infrastructure compliance page */
import React, { useState, useEffect } from "react"
import { useAuth } from "../auth/AuthContext"

export default function InfrastructureCompliance() {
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
        infrastructure: [
          { category: "Rooms", available: 12, total: 12, status: "available" },
          { category: "Equipment", available: 18, total: 20, status: "missing" },
          { category: "Facilities", available: 5, total: 5, status: "available" },
          { category: "Lighting", available: 8, total: 10, status: "available" },
        ],
      },
      {
        id: "2",
        name: "Community Skills Training Centre",
        code: "CSTC-002",
        infrastructure: [
          { category: "Rooms", available: 8, total: 10, status: "partial" },
          { category: "Equipment", available: 12, total: 15, status: "available" },
          { category: "Facilities", available: 3, total: 4, status: "damaged" },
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
            Infrastructure Compliance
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

          {/* Infrastructure items list */}
          {centres.length > 0 && centres[0].infrastructure.map((item) => (
            <div
              key={item.category}
              className="bg-card p-4 rounded-xl border border-border mb-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded bg-${item.status === "available" ? "success" : item.status === "missing" ? "danger" : "warning"}/20 flex-shrink-0>
                  <svg
                    className="w-4 h-4 text-${item.status === "available" ? "success" : item.status === "missing" ? "danger" : "warning"} mt-1"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    {item.status === "available" && (
                      <path d="M12 2v4M5 12h14M5 12l8.5 8.5" />
                    )}
                    {item.status === "missing" && (
                      <circle cx="12" cy="12" r="10" />
                      <line x1="8" y1="8" x2="16" y2="16" />
                      <line x1="16" y1="8" x2="8" y2="16" />
                    )}
                    {item.status === "damaged" && (
                      <path d="M12 2v4M5 12h14M5 12l8.5 8.5" />
                      <line x1="9" y1="9" x2="15" y2="15" />
                    )}
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="text-semibold">{item.category}</h4>
                  <p className="text-xs text-muted/60">
                    Total: {item.total} • Available: {item.available}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    item.status === "available"
                      ? "bg-success/20 text-success"
                      : item.status === "missing"
                        ? "bg-danger/20 text-danger"
                        : "bg-warning/20 text-warning"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </main>
      </div>
    </div>
  )
}