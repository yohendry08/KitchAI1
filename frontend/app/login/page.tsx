"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChefHat, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"
import { saveSession } from "@/lib/auth"

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const { token, user } = await api.login(email, password)
      saveSession(token, user)
      if (user.role === "admin") router.push("/admin")
      else if (user.role === "employee") router.push("/empleado")
      else router.push("/cliente")
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesion")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 lg:block">
        <div
          className="relative h-full bg-cover bg-center"
          style={{ backgroundImage: "url(/images/hero-restaurant.jpg)" }}
        >
          <div className="absolute inset-0 bg-foreground/40" />
          <div className="relative z-10 flex h-full flex-col justify-end p-12">
            <h2 className="max-w-md font-serif text-3xl font-bold text-primary-foreground leading-tight">
              Gestiona tu restaurante de forma inteligente
            </h2>
            <p className="mt-4 max-w-md text-primary-foreground/80 leading-relaxed">
              Accede a tu panel para controlar pedidos, reservaciones, inventario y mucho mas.
            </p>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col items-center justify-center px-6 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2">
            <ChefHat className="h-8 w-8 text-primary" />
            <span className="text-2xl font-serif font-bold text-foreground">KitchAI</span>
          </Link>

          <h1 className="font-serif text-2xl font-bold text-foreground">Iniciar Sesion</h1>
          <p className="mt-2 text-muted-foreground">Ingresa tus credenciales para acceder</p>

          <form onSubmit={handleLogin} className="mt-8 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border-border"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password" className="text-sm font-medium text-foreground">
                Contrasena
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-lg border-border pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Ocultar contrasena" : "Mostrar contrasena"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button
              type="submit"
              className="w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 py-6"
              disabled={loading}
            >
              {loading ? "Ingresando..." : "Iniciar Sesion"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            No tienes una cuenta?{" "}
            <Link href="/register" className="text-primary font-medium hover:underline">
              Registrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

