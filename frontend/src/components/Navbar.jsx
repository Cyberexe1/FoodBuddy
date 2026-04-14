import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, UtensilsCrossed, MessageCircle, User, LogOut, Leaf } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/food-log',  icon: UtensilsCrossed, label: 'Food Log' },
  { path: '/chat',      icon: MessageCircle,   label: 'AI Chat' },
  { path: '/profile',   icon: User,            label: 'Profile' },
]

export default function Navbar() {
  const location = useLocation()
  const navigate  = useNavigate()
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <>
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl text-green-600">
            <Leaf className="w-6 h-6" />
            NutriAI
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link key={path} to={path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                  ${location.pathname === path
                    ? 'bg-green-50 text-green-600'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}>
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </nav>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-500 transition-colors">
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100">
        <div className="flex">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link key={path} to={path}
              className={`flex-1 flex flex-col items-center py-3 text-xs font-medium transition-colors
                ${location.pathname === path ? 'text-green-600' : 'text-gray-400'}`}>
              <Icon className="w-5 h-5 mb-1" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  )
}
