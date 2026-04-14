import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { Camera, Type, Search, Trash2, Plus, Loader } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { addFoodLog, getTodayLogs, deleteFoodLog } from '../lib/storage'

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

export default function FoodLog() {
  const { user } = useAuth()
  const [tab, setTab] = useState('manual')
  const [query, setQuery] = useState('')
  const [logs, setLogs] = useState([])
  const [preview, setPreview] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    if (!user) return
    getTodayLogs(user.uid).then(setLogs)
  }, [user])

  const handleAddManual = async () => {
    if (!query.trim()) return
    setAdding(true)
    try {
      const res = await fetch(`${API}/api/nutrition?food=${encodeURIComponent(query)}`)
      const data = await res.json()
      const entry = {
        foodName: data.foodName || query,
        calories: data.calories || 0,
        protein:  data.protein  || 0,
        carbs:    data.carbs    || 0,
        fat:      data.fat      || 0,
      }
      const newLog = addFoodLog(user.uid, entry)
      setLogs(l => [newLog, ...l])
      setQuery('')
    } catch {
      const newLog = addFoodLog(user.uid, { foodName: query, calories: 0, protein: 0, carbs: 0, fat: 0 })
      setLogs(l => [newLog, ...l])
      setQuery('')
    } finally {
      setAdding(false)
    }
  }

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (file) { setPreview(URL.createObjectURL(file)); setImageFile(file) }
  }

  const analyzeImage = async () => {
    if (!imageFile) return
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('image', imageFile)
      const res = await fetch(`${API}/api/vision`, { method: 'POST', body: formData })
      const data = await res.json()
      const entry = {
        foodName: data.foodName || 'Unknown food',
        calories: data.calories || 0,
        protein:  data.protein  || 0,
        carbs:    data.carbs    || 0,
        fat:      data.fat      || 0,
      }
      const newLog = addFoodLog(user.uid, entry)
      setLogs(l => [newLog, ...l])
      setPreview(null); setImageFile(null)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const removeLog = (id) => {
    deleteFoodLog(user.uid, id)
    setLogs(l => l.filter(x => x.id !== id))
  }

  const total = logs.reduce((s, l) => s + (l.calories || 0), 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 pt-24 pb-24 md:pb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Food Log</h1>

        {/* Tab switcher */}
        <div className="flex gap-2 mb-6 bg-white border border-gray-100 rounded-xl p-1 shadow-sm w-fit">
          {[{ key: 'manual', icon: Type, label: 'Manual' }, { key: 'image', icon: Camera, label: 'Photo' }]
            .map(({ key, icon: Icon, label }) => (
              <button key={key} onClick={() => setTab(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                  ${tab === key ? 'bg-green-600 text-white' : 'text-gray-500 hover:text-gray-800'}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
        </div>

        {/* Manual input */}
        {tab === 'manual' && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">Search food</h2>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input value={query} onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddManual()}
                  placeholder="e.g. 2 boiled eggs, banana smoothie..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <button onClick={handleAddManual} disabled={adding || !query.trim()}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-3 rounded-xl text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50">
                {adding ? <Loader className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">Powered by NLP + Edamam nutrition database</p>
          </div>
        )}

        {/* Image upload */}
        {tab === 'image' && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">Snap your meal</h2>
            <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl cursor-pointer transition-colors
              ${preview ? 'border-green-300 bg-green-50' : 'border-gray-200 hover:border-green-300 hover:bg-green-50'}`}
              style={{ minHeight: 180 }}>
              {preview
                ? <img src={preview} alt="food preview" className="max-h-48 rounded-lg object-cover" />
                : <>
                    <Camera className="w-10 h-10 text-gray-300 mb-3" />
                    <p className="text-sm text-gray-500 font-medium">Click to upload or drag a photo</p>
                    <p className="text-xs text-gray-400 mt-1">Google Vision AI will detect the food</p>
                  </>
              }
              <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
            </label>
            {preview && (
              <button onClick={analyzeImage} disabled={loading}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-50">
                {loading ? <><Loader className="w-4 h-4 animate-spin" /> Analyzing...</> : 'Analyze with Vision AI'}
              </button>
            )}
          </div>
        )}

        {/* Today's log */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Today's log</h2>
            <span className="text-sm text-gray-500">{total} kcal total</span>
          </div>
          {logs.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">No meals logged yet today.</p>
          ) : (
            <div className="space-y-3">
              {logs.map(({ id, foodName, calories, protein, carbs, fat }) => (
                <div key={id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 group transition-colors">
                  <span className="text-2xl">🍽️</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{foodName}</p>
                    <p className="text-xs text-gray-400">P:{protein || 0}g · C:{carbs || 0}g · F:{fat || 0}g</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-700 shrink-0">{calories} kcal</span>
                  <button onClick={() => removeLog(id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-400 ml-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
