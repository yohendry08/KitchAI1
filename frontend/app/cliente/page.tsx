"use client"

import Link from "next/link"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"

export default function ClientePage() {
  return (
    <DashboardLayout role="client" title="Dashboard Cliente">
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-serif text-xl font-bold text-foreground">Cuenta creada</h2>
        <p className="mt-2 text-muted-foreground">
          Tu panel de cliente base ya esta habilitado.
        </p>
        <Link href="/" className="mt-4 inline-flex text-primary underline">
          Volver al inicio
        </Link>
      </div>
    </DashboardLayout>
  )
}


