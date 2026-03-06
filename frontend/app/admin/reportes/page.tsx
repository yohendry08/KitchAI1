"use client"

import { useEffect, useState } from "react"
import { DollarSign, TrendingUp, Users, ShoppingCart } from "lucide-react"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { api } from "@/lib/api"

export default function ReportesPage() {
  const [kpis, setKpis] = useState<any>({})
  const [weeklyData, setWeeklyData] = useState<any[]>([])

  useEffect(() => {
    api.getReportKpis().then(setKpis).catch(() => setKpis({}))
    api.getWeeklySales().then(setWeeklyData).catch(() => setWeeklyData([]))
  }, [])

  return (
    <DashboardLayout role="admin" title="Reportes">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Ingresos" value={`$${Number(kpis.sales || 0).toLocaleString()}`} subtitle="Acumulado" icon={DollarSign} />
        <KpiCard title="Crecimiento" value="+12%" subtitle="Base demo" icon={TrendingUp} />
        <KpiCard title="Empleados" value={String(kpis.totalEmployees || 0)} subtitle="Activos" icon={Users} />
        <KpiCard title="Pedidos Activos" value={String(kpis.activeOrders || 0)} subtitle="En curso" icon={ShoppingCart} />
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <h2 className="font-serif text-xl font-bold text-foreground mb-6">Tendencia Semanal</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="weeklyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(36, 60%, 50%)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="hsl(36, 60%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(30, 15%, 90%)" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip formatter={(value: number) => [`$${value}`, "Ventas"]} />
              <Area type="monotone" dataKey="sales" stroke="hsl(36, 60%, 50%)" strokeWidth={2} fill="url(#weeklyGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  )
}


