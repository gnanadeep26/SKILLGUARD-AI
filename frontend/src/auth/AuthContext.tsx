/* src/auth/AuthContext.tsx - Authentication context */
import React, { createContext, useContext, useState, ReactNode } from "react"

/* Mock user data for demonstration */
const DEMO_USER = {
  id: 1,
  email: "admin@skillguard.ai",
  full_name: "System Administrator",
  role: "admin",
}

/* Auth context */
const AuthContext = createContext({
  user: typeof DEMO_USER === "undefined" ? null : DEMO_USER,
  loading: true,
  login: () => {},
  logout: () => {},
})

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState(() => {
    // Check for stored token/session
    const stored = localStorage.getItem("skillguard_user")
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch {
        localStorage.removeItem("skillguard_user")
      }
    }
    return DEMO_USER
  })

  const [loading, setLoading] = useState(true)

  // Initialize - check storage
  useEffect(() => {
    setTimeout(() => {
      setLoading(false)
    }, 100)
  }, [])

  const login = (userData: typeof DEMO_USER) => {
    setUser(userData)
    localStorage.setItem("skillguard_user", JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("skillguard_user")
  }

  const value = { user, loading, login, logout }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)