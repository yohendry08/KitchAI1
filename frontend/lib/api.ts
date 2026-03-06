import { getToken } from "./auth"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api"

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken()
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.message || "Error de API")
  }
  return res.json() as Promise<T>
}

export const api = {
  health: () => request<{ ok: boolean }>("/health"),
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    firstName: string
    lastName: string
    email: string
    password: string
    phone?: string
  }) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getAdminDashboard: () => request<any>("/dashboard/admin"),
  getEmployeeDashboard: () => request<any>("/dashboard/employee"),
  getMenuItems: (q = "", category = "Todos") =>
    request<any[]>(
      `/menu-items?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`,
    ),
  createMenuItem: (payload: any) =>
    request("/menu-items", { method: "POST", body: JSON.stringify(payload) }),
  updateMenuItem: (id: string, payload: any) =>
    request(`/menu-items/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteMenuItem: (id: string) =>
    request(`/menu-items/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getOrders: (q = "", status = "Todos") =>
    request<any[]>(`/orders?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`),
  updateOrderStatus: (id: string, status: string) =>
    request(`/orders/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getInventoryItems: (q = "") =>
    request<any[]>(`/inventory/items?q=${encodeURIComponent(q)}`),
  createInventoryMovement: (payload: any) =>
    request("/inventory/movements", { method: "POST", body: JSON.stringify(payload) }),
  getEmployees: () => request<any[]>("/employees"),
  createEmployee: (payload: any) =>
    request("/employees", { method: "POST", body: JSON.stringify(payload) }),
  deleteEmployee: (id: string) =>
    request(`/employees/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getReportKpis: () => request<any>("/reports/kpis"),
  getWeeklySales: () => request<any[]>("/reports/sales-weekly"),
  createReservation: (payload: any) =>
    request("/reservations", { method: "POST", body: JSON.stringify(payload) }),
  askChat: (question: string) =>
    request<{ answer: string }>("/chat/ask", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),
}
