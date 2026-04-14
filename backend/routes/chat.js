const express = require('express')
const fetch   = require('node-fetch')
const router  = express.Router()

// POST /api/chat
router.post('/', async (req, res) => {
  const { message, userData } = req.body
  if (!message) return res.status(400).json({ error: 'message is required' })

  const todayCalories = (userData?.todayLogs || []).reduce((s, l) => s + (l.calories || 0), 0)
  const recentFoods   = (userData?.todayLogs || []).map(l => l.foodName).join(', ') || 'nothing logged yet'

  const prompt = `You are a professional nutrition assistant. Be concise and practical.

User profile:
- Name: ${userData?.name || 'User'}
- Age: ${userData?.age || 'unknown'}
- Goal: ${userData?.goal || 'healthy eating'}
- Dietary preference: ${userData?.diet || 'no restriction'}
- Daily calorie target: ${userData?.dailyCalorieTarget || 2000} kcal
- Calories consumed today: ${todayCalories} kcal
- Foods eaten today: ${recentFoods}

User question: ${message}

Provide a helpful, personalized nutrition response in 2-4 sentences. Use bullet points if listing items.`

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    )
    const data = await response.json()
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.'
    res.json({ reply })
  } catch (err) {
    console.error('Gemini error:', err)
    res.status(500).json({ error: 'AI service unavailable' })
  }
})

module.exports = router
