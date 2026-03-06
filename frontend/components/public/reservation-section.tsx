"use client"

import Image from "next/image"
import { useState } from "react"
import { CalendarDays, Users, User, Mail, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api } from "@/lib/api"

export function ReservationSection() {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  return (
    <section id="reservar" className="bg-card py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center font-serif text-3xl font-bold text-foreground md:text-4xl">
          Reservar una Mesa
        </h2>

        <div className="mt-12 grid gap-12 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                  <CalendarDays className="h-8 w-8 text-success" />
                </div>
                <h3 className="font-serif text-xl font-bold text-foreground">Reserva Confirmada</h3>
                <Button className="mt-6 rounded-full bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => setSubmitted(false)}>
                  Hacer otra reserva
                </Button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  setError("")
                  setLoading(true)
                  try {
                    const fd = new FormData(e.currentTarget)
                    await api.createReservation({
                      date: String(fd.get("date") || ""),
                      hour: String(fd.get("hour") || ""),
                      guests: Number(fd.get("guests") || 1),
                      name: String(fd.get("name") || ""),
                      email: String(fd.get("email") || ""),
                      phone: String(fd.get("phone") || ""),
                    })
                    setSubmitted(true)
                    e.currentTarget.reset()
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "No se pudo reservar")
                  } finally {
                    setLoading(false)
                  }
                }}
                className="flex flex-col gap-5"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="relative">
                    <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input type="date" name="date" className="pl-10 rounded-lg border-border" required />
                  </div>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input type="number" min={1} max={12} defaultValue={2} name="guests" className="pl-10 rounded-lg border-border" required />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input name="name" placeholder="Nombre" className="pl-10 rounded-lg border-border" required />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input name="email" type="email" placeholder="Email" className="pl-10 rounded-lg border-border" required />
                  </div>
                </div>

                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input name="phone" type="tel" placeholder="+1 234 567 890" className="pl-10 rounded-lg border-border" />
                </div>

                <Input name="hour" type="time" className="rounded-lg border-border" required />
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" disabled={loading} className="w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 py-6 text-base">
                  {loading ? "Enviando..." : "Reservar Ahora"}
                </Button>
              </form>
            )}
          </div>

          <div className="hidden lg:block">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image src="/images/reservation-ambience.jpg" alt="Ambiente elegante y acogedor del restaurante" fill className="object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

