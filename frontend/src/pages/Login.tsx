/* src/pages/Login.tsx - Login page */
import React, { useState } from "react"
import { useAuth } from "../auth/AuthContext"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { login, loading } = useAuth()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      alert("Please enter both email and password")
      return
    }

    setEmail("")  // Clear for demo
    setPassword("")

    // Demo login - in production would call API
    login({
      id: 1,
      email: "admin@skillguard.ai",
      full_name: "System Administrator",
      role: "admin",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <span>Authenticating...</span>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto bg-card p-8 rounded-xl border border-border text-center">
      <h2 className="text-2xl font-bold mb-6 text-foreground">
        SKILLGUARD AI Login
      </h2>
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2 text-foreground">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-primary focus-ring-opacity-40"
            placeholder="enter@skillguard.ai"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-foreground">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-primary focus-ring-opacity-40"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={}
          className="w-full btn-primary py-3 rounded-xl font-medium text-primary-foreground"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
      <p className="mt-4 text-sm text-muted/60">
        Demo credentials: admin@skillguard.ai / admin123
      </p>
    </div>
  )
}