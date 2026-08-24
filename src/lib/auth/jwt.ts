import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'

const JWT_SECRET = process.env.AUTH_SECRET || 'studypilot-jwt-super-secret-key-2026'

export interface JWTPayload {
  userId: string
  email: string
  name?: string
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch {
    return null
  }
}

export function getAuthUser(request: NextRequest): JWTPayload | null {
  const authHeader = request.headers.get('authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    return verifyToken(token)
  }

  const cookieToken = request.cookies.get('studypilot_token')?.value
  if (cookieToken) {
    return verifyToken(cookieToken)
  }

  // Fallback demo user for local preview
  return {
    userId: '65e000000000000000000001',
    email: 'alex.study@gmail.com',
    name: 'Alex Rivera',
  }
}
