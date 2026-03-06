"use client"

import { useEffect, useState } from "react"
import { DollarSign, CalendarDays, ClipboardList, Package } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { api } from "@/lib/api"

export default function AdminDashboard() {
  const [kpis, setKpis] = useState<any>({})
  const [orders, setOrders] = useState<any[]>([])

  useEffect(() => {
    api.getReportKpis().then(setKpis).catch(() => setKpis({}))
    api.getOrders("", "Todos").then(setOrders).catch(() => setOrders([]))
  }, [])

  return (
    <DashboardLayout role="admin" title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Ventas del Dia" value={`$${Number(kpis.sales || 0).toLocaleString()}`} subtitle="Acumulado" icon={DollarSign} />
        <KpiCard title="Reservaciones" value={String(kpis.reservationsToday || 0)} subtitle="Hoy" icon={CalendarDays} />
        <KpiCard title="Pedidos Activos" value={String(kpis.activeOrders || 0)} subtitle="En curso" icon={ClipboardList} />
        <KpiCard title="Inventario Bajo Stock" value={String(kpis.lowStock || 0)} subtitle="Items" icon={Package} />
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-6">
          <h2 className="font-serif text-xl font-bold text-foreground">Pedidos Recientes</h2>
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
              {orders.slice(0, 8).map((order) => (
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


