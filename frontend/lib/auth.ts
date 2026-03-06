export interface SessionUser {
  id: string
  firstName: string
  lastName: string
  email: string
  role: "admin" | "employee" | "client"
}

const TOKEN_KEY = "kitchai_token"
const USER_KEY = "kitchai_user"

export const saveSession = (token: string, user: SessionUser) => {
  if (typeof window === "undefined") return
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export const getToken = () => {
  if (typeof window === "undefined") return ""
  return localStorage.getItem(TOKEN_KEY) || ""
}

export const getUser = (): SessionUser | null => {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as SessionUser
  } catch {
    return null
  }
}

export const clearSession = () => {
  if (typeof window === "undefined") return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

