const express = require('express')
const fetch   = require('node-fetch')
const router  = express.Router()

// GET /api/nutrition?food=banana
router.get('/', async (req, res) => {
  const { food } = req.query
  if (!food) return res.status(400).json({ error: 'food query param required' })

  try {
    // USDA FoodData Central API — free, no credit card required
    // Docs: https://fdc.nal.usda.gov/api-guide.html
    const url = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(food)}&pageSize=1&api_key=${process.env.USDA_API_KEY}`
    const response = await fetch(url)
    const data = await response.json()

    const item = data?.foods?.[0]
    if (!item) {
      return res.json({ foodName: food, calories: 0, protein: 0, carbs: 0, fat: 0, source: 'not_found' })
    }

    // Extract nutrients by nutrient number
    // 208 = Energy (kcal), 203 = Protein, 205 = Carbs, 204 = Fat
    const get = (num) => {
      const n = item.foodNutrients?.find(n => n.nutrientNumber === String(num))
      return Math.round(n?.value || 0)
    }

    res.json({
      foodName: item.description,
      calories: get(208),
      protein:  get(203),
      carbs:    get(205),
      fat:      get(204),
      source:   'usda',
    })
  } catch (err) {
    console.error('Nutrition API error:', err)
    res.status(500).json({ error: 'Nutrition service unavailable' })
  }
})

module.exports = router
