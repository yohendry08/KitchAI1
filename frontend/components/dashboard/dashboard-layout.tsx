"use client"

import React from "react"

import { useState } from "react"
import { SidebarNav } from "./sidebar-nav"
import { Topbar } from "./topbar"
import { getUser } from "@/lib/auth"

interface DashboardLayoutProps {
  children: React.ReactNode
  role?: "admin" | "employee" | "client"
  userName?: string
  userRole?: string
  title: string
}

export function DashboardLayout({
  children,
  role,
  userName,
  userRole,
  title,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const sessionUser = getUser()
  const effectiveRole = sessionUser?.role ?? role ?? "client"
  const effectiveUserName =
    sessionUser ? `${sessionUser.firstName} ${sessionUser.lastName}`.trim() : (userName ?? "Usuario")
  const effectiveUserRole =
    userRole ??
    (effectiveRole === "admin" ? "Admin" : effectiveRole === "employee" ? "Mesero" : "Cliente")

  return (
    <div className="flex min-h-screen bg-background">
      <SidebarNav
        role={effectiveRole}
        userName={effectiveUserName}
        userRole={effectiveUserRole}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex flex-1 flex-col">
        <Topbar
          title={title}
          userName={effectiveUserName}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}
