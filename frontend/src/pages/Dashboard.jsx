import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import { Flame, Beef, Wheat, Droplets, TrendingUp, MessageCircle, MapPin, Plus, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { getUserProfile, getTodayLogs, getRecommendation } from '../lib/storage'

export default function Dashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState({})
  const [logs, setLogs] = useState([])
  const [tips, setTips] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const load = async () => {
      try {
        const p = getUserProfile(user.uid)
        const l = getTodayLogs(user.uid)
        const r = getRecommendation(user.uid)
        setProfile(p || {})
        setLogs(l || [])

        if (r?.tips?.length) {
          setTips(r.tips)
        } else if (l?.length > 0) {
          try {
            const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'
            const res = await fetch(`${API}/api/recommendations`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ userId: user.uid }),
            })
            const rec = await res.json()
            setTips(rec?.tips || ["Keep logging meals to get personalized insights."])
          } catch {
            setTips(["Keep logging meals to get personalized insights."])
          }
        } else {
          setTips([
            "Log your first meal to get personalized AI insights.",
            "Complete your profile to get accurate calorie targets.",
          ])
        }
      } catch (err) {
        console.error('Dashboard load error:', err)
        setTips(["Could not load data. Check your connection."])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  const totalCal   = logs.reduce((s, l) => s + (l.calories || 0), 0)
  const totalProt  = logs.reduce((s, l) => s + (l.protein  || 0), 0)
  const totalCarbs = logs.reduce((s, l) => s + (l.carbs    || 0), 0)
  const calorieGoal = profile.dailyCalorieTarget || 2000

  const macros = [
    { label: 'Calories', value: totalCal,   goal: calorieGoal, unit: 'kcal', color: 'bg-green-500',  icon: Flame,    textColor: 'text-green-600' },
    { label: 'Protein',  value: totalProt,  goal: 120,         unit: 'g',    color: 'bg-blue-500',   icon: Beef,     textColor: 'text-blue-600' },
    { label: 'Carbs',    value: totalCarbs, goal: 250,         unit: 'g',    color: 'bg-yellow-500', icon: Wheat,    textColor: 'text-yellow-600' },
    { label: 'Water',    value: 0,          goal: 2.5,         unit: 'L',    color: 'bg-cyan-500',   icon: Droplets, textColor: 'text-cyan-600' },
  ]

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center h-screen text-gray-400">Loading your dashboard...</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pt-24 pb-24 md:pb-8">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Good morning, {profile.name || user?.displayName || 'there'} 👋
            </h1>
            <p className="text-gray-500 text-sm mt-1">Goal: {profile.goal || 'Not set'} · {today}</p>
          </div>
          <Link to="/food-log"
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-700 transition-colors">
            <Plus className="w-4 h-4" /> Log food
          </Link>
        </div>

        {/* Macro cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {macros.map(({ label, value, goal, unit, color, icon: Icon, textColor }) => (
            <div key={label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500 font-medium">{label}</span>
                <Icon className={`w-4 h-4 ${textColor}`} />
              </div>
              <p className={`text-2xl font-bold ${textColor}`}>
                {value}<span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>
              </p>
              <p className="text-xs text-gray-400 mb-2">of {goal}{unit}</p>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full ${color} rounded-full transition-all`}
                  style={{ width: `${Math.min((value / goal) * 100, 100)}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Today's food log */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Today's meals</h2>
              <Link to="/food-log" className="text-sm text-green-600 hover:underline flex items-center gap-1">
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            {logs.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <p className="text-sm">No meals logged today.</p>
                <Link to="/food-log" className="text-green-600 text-sm font-medium mt-2 inline-block hover:underline">
                  Log your first meal →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {logs.slice(0, 5).map(({ id, foodName, calories, timestamp }) => (
                  <div key={id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <span className="text-2xl">🍽️</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{foodName}</p>
                      <p className="text-xs text-gray-400">
                        {timestamp?.toDate ? timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{calories} kcal</span>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-sm">
              <span className="text-gray-500">Total consumed</span>
              <span className="font-bold text-gray-900">{totalCal} kcal</span>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* AI Tips */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <h2 className="font-semibold text-gray-900">AI Insights</h2>
              </div>
              <div className="space-y-3">
                {tips.map((tip, i) => (
                  <div key={i} className="flex gap-2 text-sm text-gray-600">
                    <span className="text-green-500 mt-0.5 shrink-0">•</span>
                    {tip}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Quick actions</h2>
              <div className="space-y-2">
                {[
                  { to: '/chat',     icon: MessageCircle, label: 'Ask AI nutritionist', color: 'text-purple-600 bg-purple-50' },
                  { to: '/food-log', icon: Plus,          label: 'Log a meal',           color: 'text-green-600 bg-green-50' },
                  { to: '/chat',     icon: MapPin,        label: 'Find nearby spots',    color: 'text-blue-600 bg-blue-50' },
                ].map(({ to, icon: Icon, label, color }) => (
                  <Link key={label} to={to}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{label}</span>
                    <ChevronRight className="w-4 h-4 text-gray-300 ml-auto group-hover:text-gray-500" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Calorie remaining */}
            <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-6 text-white">
              <p className="text-green-100 text-sm mb-1">Calories remaining</p>
              <p className="text-4xl font-bold mb-1">{Math.max(calorieGoal - totalCal, 0)}</p>
              <p className="text-green-100 text-sm">kcal left for today</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
