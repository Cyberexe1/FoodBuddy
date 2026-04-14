import { useState, useRef, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { Send, Leaf, Loader } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { saveChatMessage, getChatHistory, getUserProfile, getTodayLogs } from '../lib/storage'

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

const quickReplies = [
  'What should I eat for dinner?',
  'Is my protein intake enough?',
  'Suggest a healthy breakfast',
  'How many calories did I burn?',
]

export default function Chat() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (!user) return
    const history = getChatHistory(user.uid)
    if (history.length === 0) {
      setMessages([{ role: 'assistant', text: "Hi! I'm your AI nutrition assistant powered by Gemini. Ask me anything about your diet, meals, or health goals." }])
    } else {
      setMessages(history.map(m => ({ role: m.role, text: m.text })))
    }
  }, [user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')

    const userMsg = { role: 'user', text: msg }
    setMessages(m => [...m, userMsg])
    setLoading(true)

    saveChatMessage(user.uid, userMsg)

    try {
      const profile = getUserProfile(user.uid)
      const logs    = getTodayLogs(user.uid)

      const res = await fetch(`${API}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, userData: { ...profile, todayLogs: logs } }),
      })
      const data = await res.json()
      const reply = { role: 'assistant', text: data.reply || 'Sorry, I could not get a response.' }
      setMessages(m => [...m, reply])
      saveChatMessage(user.uid, reply)
    } catch {
      const err = { role: 'assistant', text: 'Could not connect to the AI. Please make sure the backend is running.' }
      setMessages(m => [...m, err])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-20 pb-4 flex flex-col" style={{ height: '100vh' }}>

        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 mb-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <Leaf className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">NutriAI Assistant</p>
            <p className="text-xs text-green-500">● Online · Powered by Gemini</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 shrink-0 mt-1">
                  <Leaf className="w-4 h-4 text-green-600" />
                </div>
              )}
              <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line
                ${msg.role === 'user'
                  ? 'bg-green-600 text-white rounded-br-sm'
                  : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm shadow-sm'}`}>
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 shrink-0">
                <Leaf className="w-4 h-4 text-green-600" />
              </div>
              <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                <div className="flex gap-1 items-center h-4">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
          {quickReplies.map(q => (
            <button key={q} onClick={() => send(q)}
              className="shrink-0 text-xs bg-white border border-gray-200 text-gray-600 px-3 py-2 rounded-full hover:border-green-400 hover:text-green-600 transition-colors">
              {q}
            </button>
          ))}
        </div>

        <div className="flex gap-3 bg-white border border-gray-200 rounded-2xl p-2 shadow-sm">
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Ask about your nutrition..."
            className="flex-1 px-3 py-2 text-sm focus:outline-none bg-transparent" />
          <button onClick={() => send()} disabled={!input.trim() || loading}
            className="w-10 h-10 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition-colors disabled:opacity-40">
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </main>
    </div>
  )
}
