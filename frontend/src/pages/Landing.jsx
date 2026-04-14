import { Link } from 'react-router-dom'
import { Leaf, Brain, MapPin, Camera, MessageCircle, Activity, ChevronRight, CheckCircle } from 'lucide-react'

const features = [
  { icon: Camera,        title: 'Snap & Log',          desc: 'Photo your meal — AI detects food and calories instantly.' },
  { icon: Brain,         title: 'AI Recommendations',  desc: 'Gemini AI analyzes your habits and suggests personalized meals.' },
  { icon: MapPin,        title: 'Nearby Healthy Spots', desc: 'Find restaurants near you that match your dietary goals.' },
  { icon: MessageCircle, title: 'Nutrition Chatbot',    desc: 'Ask anything about food, diet, or your health goals.' },
  { icon: Activity,      title: 'Activity Tracking',   desc: 'Log workouts and get calorie targets adjusted in real time.' },
  { icon: CheckCircle,   title: 'Goal Progress',        desc: 'Track weight loss, muscle gain, or maintenance with daily insights.' },
]

const steps = [
  { step: '01', title: 'Create your profile',    desc: 'Set your age, weight, height, and health goal.' },
  { step: '02', title: 'Log your meals',          desc: 'Type, speak, or snap a photo of what you eat.' },
  { step: '03', title: 'Get smart suggestions',  desc: 'AI learns your habits and guides you every day.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-gray-800">

      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-green-600">
            <Leaf className="w-6 h-6" />
            NutriAI
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-gray-500 hover:text-gray-800 font-medium">Log in</Link>
            <Link to="/login" className="text-sm bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6 bg-gradient-to-br from-green-50 via-white to-emerald-50">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 uppercase tracking-wide">
            AI-Powered Nutrition
          </span>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
            Eat smarter with<br />
            <span className="text-green-600">AI that knows you</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
            Track meals, get personalized recommendations, and reach your health goals — powered by Google AI and real-time data.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login"
              className="flex items-center justify-center gap-2 bg-green-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-green-700 transition-colors shadow-lg shadow-green-200">
              Start for free <ChevronRight className="w-5 h-5" />
            </Link>
            <a href="#how-it-works"
              className="flex items-center justify-center gap-2 bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg border border-gray-200 hover:border-gray-300 transition-colors">
              See how it works
            </a>
          </div>
        </div>

        {/* Hero visual */}
        <div className="max-w-3xl mx-auto mt-16 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-green-600 px-6 py-4 flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-white/30" />
              <div className="w-3 h-3 rounded-full bg-white/30" />
              <div className="w-3 h-3 rounded-full bg-white/30" />
            </div>
            <span className="text-white/80 text-sm font-medium">NutriAI Dashboard</span>
          </div>
          <div className="p-6 grid grid-cols-3 gap-4">
            {[
              { label: 'Calories Today', value: '1,420', sub: '/ 2,000 kcal', color: 'text-green-600' },
              { label: 'Protein',        value: '68g',   sub: '/ 120g goal',  color: 'text-blue-600' },
              { label: 'Water',          value: '1.8L',  sub: '/ 2.5L goal',  color: 'text-cyan-600' },
            ].map(({ label, value, sub, color }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-xs text-gray-400 mb-1">{label}</p>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-gray-400 mt-1">{sub}</p>
              </div>
            ))}
          </div>
          <div className="px-6 pb-6">
            <div className="bg-green-50 rounded-xl p-4 flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-800">AI Suggestion</p>
                <p className="text-sm text-gray-500 mt-0.5">You're 580 kcal under today. Consider a high-protein snack like Greek yogurt or boiled eggs before dinner.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Everything you need to eat well</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">Six powerful features working together to make healthy eating effortless.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-6 rounded-2xl border border-gray-100 hover:border-green-200 hover:shadow-md transition-all group">
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
                  <Icon className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-gray-500 text-lg">Up and running in under 2 minutes.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-14 h-14 bg-green-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-green-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to eat smarter?</h2>
          <p className="text-green-100 text-lg mb-8">Join thousands building healthier habits with AI-powered guidance.</p>
          <Link to="/login"
            className="inline-flex items-center gap-2 bg-white text-green-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-green-50 transition-colors">
            Get started free <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-gray-900 text-center text-gray-500 text-sm">
        © 2026 NutriAI — Smart Nutrition Assistant. Powered by Google AI.
      </footer>
    </div>
  )
}
