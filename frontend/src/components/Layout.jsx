import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard,
  BarChart3,
  Target,
  TrendingUp,
  Users,
  Package,
  Radio,
  CalendarDays,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'

const menuItems = {
  ceo: [
    { to: '/', label: 'Estratégico', icon: LayoutDashboard },
    { to: '/tatico', label: 'Tático', icon: BarChart3 },
    { to: '/operacional', label: 'Operacional', icon: TrendingUp },
    { to: '/produtos', label: 'Produtos', icon: Package },
    { to: '/canais', label: 'Canais', icon: Radio },
    { to: '/metas', label: 'Metas', icon: Target },
    { to: '/marketing', label: 'Marketing', icon: BarChart3 },
    { to: '/funil', label: 'Funil Comercial', icon: TrendingUp },
    { to: '/eventos', label: 'Eventos', icon: CalendarDays },
    { to: '/usuarios', label: 'Usuários', icon: Users },
  ],
  gestor: [
    { to: '/', label: 'Tático', icon: BarChart3 },
    { to: '/operacional', label: 'Operacional', icon: TrendingUp },
    { to: '/produtos', label: 'Produtos', icon: Package },
    { to: '/canais', label: 'Canais', icon: Radio },
    { to: '/metas', label: 'Metas', icon: Target },
    { to: '/marketing', label: 'Marketing', icon: BarChart3 },
    { to: '/funil', label: 'Funil Comercial', icon: TrendingUp },
    { to: '/eventos', label: 'Eventos', icon: CalendarDays },
  ],
  operacional: [
    { to: '/', label: 'Operacional', icon: TrendingUp },
    { to: '/marketing', label: 'Marketing', icon: BarChart3 },
    { to: '/funil', label: 'Funil Comercial', icon: TrendingUp },
    { to: '/eventos', label: 'Eventos', icon: CalendarDays },
  ],
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const items = menuItems[user?.role] || menuItems.operacional

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold">CENAT DASH</h1>
          <p className="text-slate-400 text-sm mt-1">{user?.nome}</p>
          <span className="inline-block mt-1 px-2 py-0.5 bg-blue-600 rounded text-xs uppercase">{user?.role}</span>
        </div>

        <nav className="p-4 space-y-1 flex-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 text-slate-300 hover:text-white text-sm w-full">
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm px-6 py-4 flex items-center lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <h1 className="ml-4 font-semibold text-slate-800">CENAT DASH</h1>
        </header>

        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
