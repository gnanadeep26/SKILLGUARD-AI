/* src/pages/CentreList.tsx - Training centres listing page */
import React, { useState, useEffect } from "react"
import { useAuth } from "../auth/AuthContext"

export default function CentreList() {
  const { user, loading } = useAuth()
  const [centres, setCentres] = useState([])
  const [loadingCentres, setLoadingCentres] = useState(true)

  useEffect(() => {
    // In production, fetch from API
    const demoCentres = [
      {
        id: "1",
        name: "Government Industrial Training Centre",
        code: "GITC-001",
        description: "Government-funded training centre for industrial skills",
        is_active: true,
        is_verified: true,
      },
      {
        id: "2",
        name: "Community Skills Training Centre",
        code: "CSTC-002",
        description: "Community-based vocational training centre",
        is_active: true,
        is_verified: false,
      },
    ]
    setCentres(demoCentres)
    setLoadingCentres(false)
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
            Training Centres
          </h1>
        </div>
      </nav>

      <main className="p-6">
        {loadingCentres ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <span>Loading centres...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {centres.map((centre) => (
              <div
                key={centre.id}
                className="bg-card p-4 rounded-xl border border-border hover:bg-hover/50 transition-colors cursor-pointer"
                onClick={() => window.location.href = `/centre/${centre.id}`}
              >
                <h3 className="text-lg font-bold text-foreground">
                  {centre.name}
                </h3>
                <p className="text-muted/60 mt-1">
                  {centre.code}
                </p>
                <p className="text-sm mt-2">
                  {centre.description || "No description"}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className={
                    centre.is_verified
                      ? "bg-success/20 text-success"
                      : "bg-warning/20 text-warning"
                  }>
                    {centre.is_verified ? "Verified" : "Pending"}
                  </span>
                  <span className="text-xs text-muted">
                    {centre.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}