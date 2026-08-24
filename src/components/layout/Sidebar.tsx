'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Brain, LayoutDashboard, MessageSquare, Calendar, BookOpen,
  BarChart3, FileText, Trophy, Menu, X, LogOut, Zap, Layers
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getStoredSession, clearStoredSession, type UserSession } from '@/lib/auth-store'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Subject Library', href: '/subjects', icon: BookOpen },
  { name: 'AI Agent', href: '/agent', icon: MessageSquare },
  { name: 'Study Plan', href: '/study-plan', icon: Calendar },
  { name: 'Syllabus', href: '/syllabus', icon: Layers },
  { name: 'Quiz', href: '/quiz', icon: Trophy },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Notes & PDFs', href: '/notes', icon: FileText },
]

interface SidebarProps {
  userName?: string
  userEmail?: string
}

export function Sidebar({ userName: propUserName, userEmail: propUserEmail }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [session, setSession] = useState<UserSession | null>(null)

  useEffect(() => {
    setSession(getStoredSession())
    const update = () => setSession(getStoredSession())
    window.addEventListener('studypilot_auth_change', update)
    return () => window.removeEventListener('studypilot_auth_change', update)
  }, [])

  const currentName = propUserName || session?.name || 'Student User'
  const currentEmail = propUserEmail || session?.email || 'student@studypilot.ai'

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {
      // Ignore
    } finally {
      clearStoredSession()
      setLoggingOut(false)
      router.push('/auth/login')
    }
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
        <img
          src="/logo.png"
          alt="StudyPilot AI"
          className="w-8 h-8 object-contain flex-shrink-0 rounded-lg"
        />
        <div>
          <p className="font-bold text-gray-900 text-sm leading-tight">Study<span className="text-blue-600">Pilot</span></p>
          <p className="text-[11px] text-gray-400 font-medium">Your AI Study Agent</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Icon className={cn('w-4.5 h-4.5', isActive ? 'text-violet-600' : 'text-gray-400')} size={18} />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* What to study CTA */}
      <div className="px-3 py-2">
        <Link
          href="/agent?action=what-now"
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium px-4 py-3 rounded-xl hover:opacity-90 transition-opacity"
        >
          <Zap className="w-4 h-4" />
          What should I study now?
        </Link>
      </div>

      {/* User */}
      <div className="px-3 py-4 border-t border-gray-100 mt-2">
        <div className="flex items-center gap-3 px-2 mb-2">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {currentName[0]?.toUpperCase() || 'S'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{currentName}</p>
            <p className="text-xs text-gray-400 truncate">{currentEmail}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-all w-full cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          {loggingOut ? 'Signing out...' : 'Sign out'}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shadow-sm"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <div className={cn(
        'lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-white z-50 transform transition-transform duration-300 shadow-xl',
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <SidebarContent />
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 flex-col bg-white border-r border-gray-100 min-h-screen fixed left-0 top-0 bottom-0">
        <SidebarContent />
      </aside>
    </>
  )
}
