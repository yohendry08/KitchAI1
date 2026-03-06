"use client"

import { useEffect, useState } from "react"
import { ClipboardList, CalendarDays, AlertTriangle } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { api } from "@/lib/api"

export default function EmpleadoDashboard() {
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [lowStockItems, setLowStockItems] = useState<any[]>([])

  useEffect(() => {
    api.getEmployeeDashboard().then((d) => {
      setRecentOrders(d.recentOrders || [])
      setLowStockItems(d.lowStockItems || [])
    }).catch(() => {
      setRecentOrders([])
      setLowStockItems([])
    })
  }, [])

  return (
    <DashboardLayout role="employee" title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard title="Pedidos" value={String(recentOrders.length)} subtitle="Pedidos activos" icon={ClipboardList} />
        <KpiCard title="Reservas para Hoy" value="-" subtitle="Desde backend admin" icon={CalendarDays} />
        <KpiCard title="Nivel de Inventario" value={String(lowStockItems.length)} subtitle="Items bajo stock" icon={AlertTriangle} />
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card">
        <div className="p-6">
          <h2 className="font-serif text-xl font-bold text-foreground">Pedidos Activos</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-t border-border">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Pedido</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Mesa</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentOrders.map((order) => (
                <tr key={order.id + order.table} className="hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{order.id}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{order.table}</td>
                  <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                  <td className="px-6 py-4 text-sm font-medium text-foreground">${Number(order.total).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}


