/* src/components/layout/Sidebar.tsx - Navigation sidebar */
import React from "react"
import { Menu, MenuItem } from "lucide-react"

export interface SidebarProps {
  isCollapsed: boolean
  setIsCollapsed: (collapsed: boolean) => void
  currentPage: string
  setCurrentPage: (page: string) => void
  role: string
}

export default function Sidebar({
  isCollapsed,
  setIsCollapsed,
  currentPage,
  setCurrentPage,
  role,
}: SidebarProps) {
  const menuItems = [
    { label: "Dashboard", href: "/", icon: "Layout" },
    { label: "Training Centres", href: "/centres", icon: "Building" },
    { label: "Video Monitoring", href: "/videos", icon: "Video" },
    { label: "Attendance Analytics", href: "/attendance", icon: "ChartBar" },
    { label: "Infrastructure Compliance", href: "/infrastructure", icon: "HardHat" },
    { label: "Alerts", href: "/alerts", icon: "AlertCircle" },
    { label: "Reports", href: "/reports", icon: "FileText" },
    { label: "User Management", href: "/users", icon: "Users" },
  ]

  // Filter based on role
  let filteredItems = menuItems
  if (role !== "admin") {
    filteredItems = menuItems.filter(
      (item) => item.label !== "User Management"
    )
  }

  return (
    <aside
      className="fixed left-0 top-0 h-full w-64 bg-navbar transition-all duration-300 ease-in-out"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex h-full flex-col p-4">
        <div className="flex h-16 items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">
            SKILLGUARD AI
          </h2>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded hover:bg-card"
            aria-label="Toggle sidebar"
          >
            {isCollapsed ? (
              <Menu size={20} />
            ) : (
              <Menu size={20} />
            )}
          </button>
        </div>

        <nav className="flex flex-col gap-2">
          {filteredItems.map((item) => (
            <MenuItem
              key={item.label}
              onClick={() => setCurrentPage(item.href)}
              className={`
                flex items-center gap-3 rounded-md p-2 transition-colors 
                ${currentPage === item.href 
                  ? "bg-card text-foreground"
                  : "text-muted hover:bg-card"}
              `}
              aria-current={currentPage === item.href ? "page" : undefined}
            >
              <item.icon
                className="w-4 h-4"
                aria-hidden={true}
              />{item.label}
            </MenuItem>
          ))}
        </nav>

        <div className="mt-auto text-xs text-muted">
          {role}
        </div>
      </div>
    </aside>
  )
}