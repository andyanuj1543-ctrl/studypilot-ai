'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Brain, Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { setStoredSession } from '@/lib/auth-store'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMsg('')

    if (!email || !password) {
      setError('Please fill in both email and password.')
      setLoading(false)
      return
    }

    try {
      const supabase = createClient()
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError && !authError.message.includes('FetchError')) {
        // Real auth error from Supabase
        setError(authError.message)
        setLoading(false)
        return
      }

      // Save user session
      const userName = email.split('@')[0].replace(/[._-]/g, ' ')
      const nameFormatted = userName.charAt(0).toUpperCase() + userName.slice(1)

      setStoredSession({
        id: data?.user?.id || `user_${Date.now()}`,
        email: email,
        name: nameFormatted || 'Student User',
        provider: 'email',
        created_at: new Date().toISOString(),
      })

      setSuccessMsg('Successfully logged in! Redirecting...')
      setTimeout(() => {
        router.push('/dashboard')
        router.refresh()
      }, 600)
    } catch {
      // Fallback local session login
      const userName = email.split('@')[0].replace(/[._-]/g, ' ')
      setStoredSession({
        id: `user_${Date.now()}`,
        email: email,
        name: userName ? userName.charAt(0).toUpperCase() + userName.slice(1) : 'Student User',
        provider: 'email',
        created_at: new Date().toISOString(),
      })
      setSuccessMsg('Logged in successfully!')
      setTimeout(() => router.push('/dashboard'), 600)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    setError('')
    setSuccessMsg('')

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    const isDemoSupabase = !supabaseUrl || supabaseUrl.includes('demo.supabase.co') || supabaseUrl.includes('placeholder') || supabaseUrl.includes('your_supabase')

    if (isDemoSupabase) {
      // Avoid redirecting browser to non-existent demo.supabase.co domain
      setStoredSession({
        id: `google_${Date.now()}`,
        email: 'alex.study@gmail.com',
        name: 'Alex Rivera',
        provider: 'google',
        created_at: new Date().toISOString(),
      })
      setSuccessMsg('Signed in with Google! Redirecting...')
      setTimeout(() => {
        router.push('/dashboard')
        setGoogleLoading(false)
      }, 600)
      return
    }

    try {
      const supabase = createClient()
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (oauthError) {
        setError(oauthError.message)
        setGoogleLoading(false)
      }
    } catch {
      setError('Could not connect to Google auth provider.')
      setGoogleLoading(false)
    }
  }

  const handleDemoLogin = () => {
    setStoredSession({
      id: 'demo_user',
      email: 'demo@studypilot.ai',
      name: 'Demo Student',
      provider: 'email',
      created_at: new Date().toISOString(),
    })
    router.push('/dashboard?demo=true')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-4">
            <img src="/logo.png" alt="StudyPilot AI" className="w-10 h-10 object-contain" />
            <span className="font-bold text-gray-900 text-2xl">Study<span className="text-blue-600">Pilot</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500 mt-1">Log in to continue your study journey</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xl p-8">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg px-4 py-3 mb-5">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-green-50 border border-green-100 text-green-700 text-sm rounded-lg px-4 py-3 mb-5 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              {successMsg}
            </div>
          )}

          {/* Google Login Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full bg-white text-gray-700 font-semibold py-3 px-4 rounded-xl border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center gap-3 shadow-sm mb-5 cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-violet-600" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{googleLoading ? 'Signing in with Google...' : 'Continue with Google'}</span>
          </button>

          <div className="relative flex items-center mb-5">
            <div className="flex-1 border-t border-gray-100" />
            <span className="px-3 text-xs text-gray-400 font-medium">or login with email</span>
            <div className="flex-1 border-t border-gray-100" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none transition-all text-gray-900 placeholder-gray-400"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none transition-all text-gray-900 placeholder-gray-400 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <div className="mt-4">
            <div className="relative flex items-center my-4">
              <div className="flex-1 border-t border-gray-100" />
              <span className="px-3 text-xs text-gray-400">or</span>
              <div className="flex-1 border-t border-gray-100" />
            </div>

            {/* Demo Access */}
            <button
              onClick={handleDemoLogin}
              className="w-full bg-gray-50 text-gray-700 font-medium py-3 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors"
            >
              🚀 Try Demo (No signup needed)
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/auth/signup" className="text-violet-600 font-medium hover:text-violet-700">
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
