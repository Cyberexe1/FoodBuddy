import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './lib/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import FoodLog from './pages/FoodLog'
import Chat from './pages/Chat'
import Profile from './pages/Profile'

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth()
  if (user === undefined) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>
  return user ? children : <Navigate to="/login" />
}

const PublicRoute = ({ children }) => {
  const { user } = useAuth()
  if (user === undefined) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>
  return user ? <Navigate to="/dashboard" /> : children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login"      element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
        <Route path="/dashboard"  element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/food-log"   element={<ProtectedRoute><FoodLog /></ProtectedRoute>} />
        <Route path="/chat"       element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/profile"    element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
