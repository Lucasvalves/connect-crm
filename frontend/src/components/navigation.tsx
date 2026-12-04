import { Link } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { cn } from '../lib/utils'
import { Users, UserPlus, FileText, LayoutDashboard, LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const navItems = [
  { href: '/dashboard', label: 'Início',     icon: LayoutDashboard },
  { href: '/customers', label: 'Clientes',   icon: Users },
  { href: '/contacts',  label: 'Contatos',   icon: UserPlus },
  { href: '/report',    label: 'Relatório',  icon: FileText },
]

export function Navigation() {
  const { pathname } = useLocation()
  const navigate     = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => { logout(); navigate('/authentication') }

  const initials = user ? user.email.substring(0, 2).toUpperCase() : '??'

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-56 flex-col bg-stone-900 text-stone-100">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-5 border-b border-stone-700/60">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white text-xs font-bold tracking-tight">
          CC
        </div>
        <span className="text-base font-semibold tracking-tight">ConnectCRM</span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              to={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-stone-400 hover:bg-stone-800 hover:text-stone-100'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer / user */}
      {user && (
        <div className="border-t border-stone-700/60 px-3 py-3">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-xs font-medium text-stone-200">{user.email.split('@')[0]}</p>
              <p className="truncate text-xs text-stone-500">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sair"
              className="text-stone-500 hover:text-stone-200 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}
