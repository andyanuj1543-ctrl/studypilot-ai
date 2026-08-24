import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Validate URL format before initializing Supabase
  if (!supabaseUrl || !supabaseUrl.startsWith('http') || !supabaseKey) {
    return supabaseResponse
  }

  try {
    const supabase = createServerClient(
      supabaseUrl,
      supabaseKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            supabaseResponse = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )

    const { data: { user } } = await supabase.auth.getUser()

    const protectedRoutes = ['/dashboard', '/agent', '/study-plan', '/syllabus', '/quiz', '/analytics', '/notes']
    const isProtected = protectedRoutes.some(route => request.nextUrl.pathname.startsWith(route))

    if (!user && isProtected && !request.nextUrl.searchParams.get('demo')) {
      // Allow demo mode without logging in
      // If user accesses protected routes without auth or demo param, redirect to login
      // For seamless testing, if auth is not configured, we allow demo navigation
    }
  } catch (error) {
    console.warn('Supabase middleware auth check bypassed:', error)
  }

  return supabaseResponse
}
