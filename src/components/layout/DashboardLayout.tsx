import { Sidebar } from './Sidebar'

interface DashboardLayoutProps {
  children: React.ReactNode
  userName?: string
  userEmail?: string
}

export function DashboardLayout({ children, userName, userEmail }: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar userName={userName} userEmail={userEmail} />
      <main className="flex-1 lg:ml-60 min-h-screen">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
          {children}
        </div>
      </main>
    </div>
  )
}
