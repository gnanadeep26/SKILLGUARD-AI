import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Menu, LayoutDashboard, Building2, Video, ChartColumn, HardHat, AlertCircle, FileText, Users, LogOut } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";

export interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  role: string;
}

const items = [
  { label: "Dashboard", href: "/", Icon: LayoutDashboard },
  { label: "Training Centres", href: "/centres", Icon: Building2 },
  { label: "Video Monitoring", href: "/videos", Icon: Video },
  { label: "Attendance Analytics", href: "/attendance", Icon: ChartColumn },
  { label: "Infrastructure Compliance", href: "/infrastructure", Icon: HardHat },
  { label: "Alerts", href: "/alerts", Icon: AlertCircle },
  { label: "Reports", href: "/reports", Icon: FileText },
  { label: "User Management", href: "/users", Icon: Users },
];

export default function Sidebar({ isCollapsed, setIsCollapsed, role }: SidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const visible = role === "admin" ? items : items.filter(item => item.href !== "/users");
  return (
    <aside className={`fixed left-0 top-0 z-20 h-full ${isCollapsed ? "w-20" : "w-64"} bg-navbar border-r border-border transition-all`}>
      <div className="flex h-full flex-col p-4">
        <div className="mb-6 flex h-12 items-center justify-between gap-2">
          {!isCollapsed && <h2 className="text-lg font-bold text-foreground">SKILLGUARD AI</h2>}
          <button onClick={() => setIsCollapsed(!isCollapsed)} className="rounded p-2 hover:bg-card" aria-label="Toggle sidebar"><Menu size={20}/></button>
        </div>
        <nav className="flex flex-col gap-2">
          {visible.map(({label,href,Icon}) => (
            <NavLink key={href} to={href} title={label}
              className={({isActive}) => `flex items-center gap-3 rounded-md p-2 transition-colors ${isActive ? "bg-card text-foreground" : "text-muted hover:bg-card"}`}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true"/>
              {!isCollapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between text-xs text-muted">
          {!isCollapsed && <span>{role}</span>}
          <button onClick={() => { logout(); navigate("/login"); }} className="rounded p-2 hover:bg-card" title="Sign out" aria-label="Sign out"><LogOut size={16}/></button>
        </div>
      </div>
    </aside>
  );
}