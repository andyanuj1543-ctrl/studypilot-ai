'use client'

export interface UserSession {
  id: string
  email: string
  name: string
  avatar?: string
  provider: 'email' | 'google'
  created_at: string
}

const AUTH_KEY = 'studypilot_user_session'

export function getStoredSession(): UserSession | null {
  if (typeof window === 'undefined') return null
  try {
    const data = localStorage.getItem(AUTH_KEY)
    if (!data) return null
    return JSON.parse(data)
  } catch {
    return null
  }
}

export function setStoredSession(session: UserSession): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(session))
    window.dispatchEvent(new Event('studypilot_auth_change'))
  } catch (err) {
    console.error('Failed to store session:', err)
  }
}

export function clearStoredSession(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(AUTH_KEY)
    window.dispatchEvent(new Event('studypilot_auth_change'))
  } catch (err) {
    console.error('Failed to clear session:', err)
  }
}
