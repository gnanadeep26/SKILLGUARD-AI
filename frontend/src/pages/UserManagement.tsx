/* src/pages/UserManagement.tsx - User management page */
import React, { useState, useEffect } from "react"
import { useAuth } from "../auth/AuthContext"

export default function UserManagement() {
  const { user, loading } = useAuth()
  
  // Check if user has admin role
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-navbar">
        <p className="text-red-600 text-center p-4">Access denied. Admin role required.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-navbar">
        <div className="flex h-full items-center justify-center p-4">
          <span className="text-foreground">Loading...</span>
        </div>
      </div>
    )
  }

  const [users, setUsers] = useState([])
  const [newUser, setNewUser] = useState({
    email: "",
    full_name: "",
    role: "user",
  })

  useEffect(() => {
    // In production, fetch from API
    const demoUsers = [
      {
        id: 1,
        email: "admin@skillguard.ai",
        full_name: "System Administrator",
        role: "admin",
      },
      {
        id: 2,
        email: "monitor@skillguard.ai",
        full_name: "Demo Monitor",
        role: "monitor",
      },
      {
        id: 3,
        email: "viewer@skillguard.ai",
        full_name: "Demo Viewer",
        role: "viewer",
      },
    ]
    setUsers(demoUsers)
  }, [])

  const handleSave = () => {
    // In production, would call API
    setNewUser({
      email: "",
      full_name: "",
      role: "user",
    })
    alert("User saved successfully")
  }

  const handleDelete = (userId: number) => {
    if (confirm(`Are you sure you want to delete user ID ${userId}?`)) {
      // In production, would call API
      alert("User deleted successfully")
    }
  }

  return (
    <div className="min-h-screen">
      <nav className="bg-navbar min-h-screen">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold text-foreground">
            User Management
          </h1>
        </div>
      </nav>

      <main className="p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Users
          </h2>
          
          {/* User table */}
          {users.length === 0 ? (
            <p className="text-muted">No users found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="p-3 border-b border-border text-left">Email</th>
                    <th className="p-3 border-b border-border text-left">Name</th>
                    <th className="p-3 border-b border-border text-left">Role</th>
                    <th className="p-3 border-b border-border text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-border">
                      <td className="p-3 text-foreground">{u.email}</td>
                      <td className="p-3 text-foreground">{u.full_name}</td>
                      <td className="p-3">
                        <span className={
                          u.role === "admin"
                            ? "bg-danger/20 text-danger"
                            : u.role === "monitor"
                              ? "bg-warning/20 text-warning"
                              : "bg-success/20 text-success"
                        }>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3">
                        <button className="text-primary text-xs hover:underline">
                          View
                        </button>{" "}
                        <button className="text-danger text-xs ml-2 hover:underline">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Add new user form */}
          <div className="bg-card p-4 rounded-xl border border-border mt-6">
            <h3 className="text-semibold mb-3">Add New User</h3>
            <input
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => 
                setNewUser({ ...newUser, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-border mb-2"
            />
            <input
              placeholder="Full Name"
              value={newUser.full_name}
              onChange={(e) => 
                setNewUser({ ...newUser, full_name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-border mb-2"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-border mb-3"
            >
              <option value="admin">Admin</option>
              <option value="monitor">Monitor</option>
              <option value="user">User</option>
            </select>
            <button
              onClick={handleSave}
              className="btn-primary w-full py-2 rounded-xl font-medium"
            >
              Save User
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}