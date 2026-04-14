import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Leaf, ChevronRight, ChevronLeft } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { saveUserProfile } from '../lib/storage'

const goals = ['Weight Loss', 'Muscle Gain', 'Maintenance', 'Improve Energy']
const diets  = ['No Restriction', 'Vegetarian', 'Vegan', 'Keto', 'Gluten-Free', 'Dairy-Free']

// Mifflin-St Jeor BMR (assuming male default; gender can be added later)
const calcBMR = ({ weight, height, age }) =>
  Math.round(10 * Number(weight) + 6.25 * Number(height) - 5 * Number(age) + 5)

export default function Onboarding() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name: '', age: '', weight: '', height: '', goal: '', diet: '' })
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const finish = () => {
    setLoading(true)
    try {
      const bmr = calcBMR(form)
      saveUserProfile(user.uid, { ...form, dailyCalorieTarget: bmr })
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-green-600 font-bold text-2xl mb-2">
            <Leaf className="w-7 h-7" /> NutriAI
          </div>
          <p className="text-gray-500 text-sm">Step {step} of 3 — Let's set up your profile</p>
          <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 rounded-full transition-all duration-300" style={{ width: `${(step / 3) * 100}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Basic info</h2>
              {[
                { label: 'Full name', key: 'name', type: 'text',   placeholder: 'Alex Johnson' },
                { label: 'Age',       key: 'age',  type: 'number', placeholder: '25' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type={type} value={form[key]} onChange={e => set(key, e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Body measurements</h2>
              {[
                { label: 'Weight (kg)', key: 'weight', placeholder: '70' },
                { label: 'Height (cm)', key: 'height', placeholder: '175' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type="number" value={form[key]} onChange={e => set(key, e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900">Your goals</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Health goal</label>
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dietary preference</label>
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
            </div>
          )}

          <div className="flex gap-3 mt-8">
            {step > 1 && (
              <button onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-1 px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            )}
            <button disabled={loading}
              onClick={() => step < 3 ? setStep(s => s + 1) : finish()}
              className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-700 transition-colors disabled:opacity-50">
              {loading ? 'Saving...' : step < 3 ? 'Continue' : 'Go to Dashboard'}
              {!loading && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
