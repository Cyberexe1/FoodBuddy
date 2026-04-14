import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { User, Target, Utensils, Save, CheckCircle, Loader } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { getUserProfile, saveUserProfile } from '../lib/storage'

const goals = ['Weight Loss', 'Muscle Gain', 'Maintenance', 'Improve Energy']
const diets  = ['No Restriction', 'Vegetarian', 'Vegan', 'Keto', 'Gluten-Free', 'Dairy-Free']

const calcBMR = ({ weight, height, age }) =>
  weight && height && age
    ? Math.round(10 * Number(weight) + 6.25 * Number(height) - 5 * Number(age) + 5)
    : null

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ name: '', age: '', weight: '', height: '', goal: '', diet: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!user) return
    const p = getUserProfile(user.uid)
    if (p) setForm(f => ({ ...f, ...p }))
    setLoading(false)
  }, [user])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const save = () => {
    const bmr = calcBMR(form)
    saveUserProfile(user.uid, { ...form, dailyCalorieTarget: bmr })
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const bmr = calcBMR(form)

  if (loading) return (
    <div className="min-h-screen bg-gray-50"><Navbar />
      <div className="flex items-center justify-center h-screen text-gray-400">Loading profile...</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 pt-24 pb-24 md:pb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>

        {bmr && (
          <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-6 text-white mb-6">
            <p className="text-green-100 text-sm mb-1">Your daily calorie target (BMR)</p>
            <p className="text-4xl font-bold">{bmr} <span className="text-xl font-normal text-green-100">kcal/day</span></p>
            <p className="text-green-100 text-sm mt-2">Goal: {form.goal || '—'}</p>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-green-600" />
            <h2 className="font-semibold text-gray-900">Basic info</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Full name',   key: 'name',   type: 'text',   placeholder: 'Alex Johnson', span: true },
              { label: 'Age',         key: 'age',    type: 'number', placeholder: '25' },
              { label: 'Weight (kg)', key: 'weight', type: 'number', placeholder: '70' },
              { label: 'Height (cm)', key: 'height', type: 'number', placeholder: '175' },
            ].map(({ label, key, type, placeholder, span }) => (
              <div key={key} className={span ? 'col-span-2' : ''}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input type={type} value={form[key]} onChange={e => set(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-green-600" />
            <h2 className="font-semibold text-gray-900">Health goal</h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {goals.map(g => (
              <button key={g} onClick={() => set('goal', g)}
                className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors
                  ${form.goal === g ? 'bg-green-600 text-white border-green-600' : 'border-gray-200 text-gray-600 hover:border-green-300'}`}>
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Utensils className="w-5 h-5 text-green-600" />
            <h2 className="font-semibold text-gray-900">Dietary preference</h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {diets.map(d => (
              <button key={d} onClick={() => set('diet', d)}
                className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors
                  ${form.diet === d ? 'bg-green-600 text-white border-green-600' : 'border-gray-200 text-gray-600 hover:border-green-300'}`}>
                {d}
              </button>
            ))}
          </div>
        </div>

        <button onClick={save} disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-4 rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:opacity-50">
          {saving ? <><Loader className="w-5 h-5 animate-spin" /> Saving...</>
           : saved  ? <><CheckCircle className="w-5 h-5" /> Saved!</>
           : <><Save className="w-5 h-5" /> Save changes</>}
        </button>
      </main>
    </div>
  )
}
