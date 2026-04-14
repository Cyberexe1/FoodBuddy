const express = require('express')
const fetch   = require('node-fetch')
const router  = express.Router()

// POST /api/recommendations
// Body: { userId, profile: {...}, logs: [...] }
// Profile and logs come from frontend localStorage — no Firestore needed
router.post('/', async (req, res) => {
  const { profile = {}, logs = [] } = req.body

  const totalCal    = logs.reduce((s, l) => s + (l.calories || 0), 0)
  const recentFoods = logs.map(l => l.foodName).filter(Boolean).join(', ') || 'none'

  const prompt = `You are a nutrition expert. Based on this user's data, generate 3 short meal suggestions and 2 health tips.

User: ${profile.name || 'User'}, Goal: ${profile.goal || 'healthy eating'}, Diet: ${profile.diet || 'no restriction'}
Daily target: ${profile.dailyCalorieTarget || 2000} kcal
Recent foods: ${recentFoods}
Total calories today: ${totalCal}

Respond ONLY in this JSON format with no extra text:
{
  "suggestedMeals": ["meal1", "meal2", "meal3"],
  "tips": ["tip1", "tip2"]
}`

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
    const raw  = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'
    let json
    try {
      json = JSON.parse(raw.replace(/```json|```/g, '').trim())
    } catch {
      json = { suggestedMeals: [], tips: [raw.slice(0, 200)] }
    }
    res.json(json)
  } catch (err) {
    console.error('Recommendations error:', err)
    res.status(500).json({ error: 'Recommendation service unavailable' })
  }
})

module.exports = router
