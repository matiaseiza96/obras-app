import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard,
  HardHat,
  CheckSquare,
  Package,
  Clock,
  ShoppingCart,
  Users,
  LogOut,
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['supervisor', 'encargado'] },
  { to: '/obras', icon: HardHat, label: 'Obras', roles: ['supervisor', 'encargado', 'operario'] },
  { to: '/tareas', icon: CheckSquare, label: 'Tareas', roles: ['supervisor', 'encargado', 'operario'] },
  { to: '/stock', icon: Package, label: 'Stock', roles: ['supervisor', 'encargado'] },
  { to: '/horas', icon: Clock, label: 'Horas', roles: ['supervisor', 'encargado', 'operario'] },
  { to: '/pedidos', icon: ShoppingCart, label: 'Pedidos', roles: ['supervisor', 'encargado'] },
  { to: '/equipo', icon: Users, label: 'Equipo', roles: ['supervisor'] },
]

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const visibleNav = navItems.filter((item) => item.roles.includes(user?.rol))

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-slate-100">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex flex-col w-56 bg-slate-900 text-white">
        <div className="flex items-center gap-2 px-4 py-5 border-b border-slate-700">
          <div className="bg-orange-500 rounded-lg p-1.5">
            <HardHat size={18} />
          </div>
          <span className="font-bold text-lg">Obras App</span>
        </div>

        <nav className="flex-1 py-4 px-2 space-y-1">
          {visibleNav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="text-xs text-slate-400 mb-1">{user?.nombre}</div>
          <div className="text-xs text-slate-500 capitalize mb-3">{user?.rol}</div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors"
          >
            <LogOut size={16} />
            Salir
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between bg-slate-900 text-white px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 rounded-lg p-1">
              <HardHat size={16} />
            </div>
            <span className="font-bold">Obras App</span>
          </div>
          <span className="text-slate-300 text-sm">{user?.nombre}</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden flex border-t border-slate-200 bg-white">
          {visibleNav.slice(0, 5).map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-2 text-xs gap-1 transition-colors ${
                  isActive ? 'text-orange-500' : 'text-slate-500'
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
