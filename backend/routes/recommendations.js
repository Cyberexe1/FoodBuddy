const express = require('express')
const fetch   = require('node-fetch')
const { db }  = require('../firebase')
const router  = express.Router()

// POST /api/recommendations  { userId }
router.post('/', async (req, res) => {
  const { userId } = req.body
  if (!userId) return res.status(400).json({ error: 'userId required' })

  try {
    // Fetch user profile + recent logs from Firestore
    const [profileSnap, logsSnap] = await Promise.all([
      db.collection('users').doc(userId).get(),
      db.collection('foodLogs').where('userId', '==', userId).orderBy('timestamp', 'desc').limit(10).get(),
    ])

    const profile = profileSnap.data() || {}
    const logs    = logsSnap.docs.map(d => d.data())
    const totalCal = logs.reduce((s, l) => s + (l.calories || 0), 0)
    const recentFoods = logs.map(l => l.foodName).join(', ') || 'none'

    const prompt = `You are a nutrition expert. Based on this user's data, generate 3 short meal suggestions and 2 health tips.

User: ${profile.name}, Goal: ${profile.goal}, Diet: ${profile.diet}
Daily target: ${profile.dailyCalorieTarget || 2000} kcal
Recent foods: ${recentFoods}
Total calories today: ${totalCal}

Respond in JSON format:
{
  "suggestedMeals": ["meal1", "meal2", "meal3"],
  "tips": ["tip1", "tip2"]
}`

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
      // Gemini sometimes returns plain text — wrap it gracefully
      json = { suggestedMeals: [], tips: [raw.slice(0, 200)] }
    }

    // Save to Firestore
    await db.collection('recommendations').doc(userId).set({
      ...json, generatedAt: new Date(),
    })

    res.json(json)
  } catch (err) {
    console.error('Recommendations error:', err)
    res.status(500).json({ error: 'Recommendation service unavailable' })
  }
})

module.exports = router
