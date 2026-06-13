import Link from 'next/link'
import { Shield, Bell, LogOut } from 'lucide-react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-52 bg-white border-r flex flex-col py-6 px-4 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2 mb-8">
          <Shield className="w-5 h-5 text-orange-500" />
          <span className="font-bold">EtsyGuard</span>
        </Link>
        <nav className="space-y-1 flex-1">
          {[
            { href: '/dashboard', label: 'Overview', icon: Shield },
            { href: '/alerts', label: 'Alerts', icon: Bell },
          ].map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-orange-50 hover:text-orange-600 transition-colors"
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>
        <Link
          href="/api/auth/signout"
          className="flex items-center gap-3 px-3 py-2 text-sm text-gray-400 hover:text-gray-600"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </Link>
      </aside>
      <main className="flex-1 p-8 max-w-4xl">{children}</main>
    </div>
  )
}
