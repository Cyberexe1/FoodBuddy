const express  = require('express')
const multer   = require('multer')
const vision   = require('@google-cloud/vision')
const fetch    = require('node-fetch')
const router   = express.Router()

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } })

// Vision client uses GOOGLE_APPLICATION_CREDENTIALS env var automatically
const client = new vision.ImageAnnotatorClient()

// POST /api/vision  (multipart: image file)
router.post('/', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'image file required' })

  try {
    // Detect food labels from image
    const [result] = await client.labelDetection({ image: { content: req.file.buffer } })
    const labels = result.labelAnnotations || []

    // Pick the most confident food-related label
    const foodLabel = labels.find(l => l.score > 0.7)?.description || labels[0]?.description || 'food'

    // Call nutrition route internally via direct function (avoids self-HTTP call)
    const nutUrl = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(foodLabel)}&pageSize=1&api_key=${process.env.USDA_API_KEY}`
    const nutResponse = await fetch(nutUrl)
    const nutData = await nutResponse.json()
    const item = nutData?.foods?.[0]
    const getNutrient = (num) => {
      const n = item?.foodNutrients?.find(n => n.nutrientNumber === String(num))
      return Math.round(n?.value || 0)
    }
    const nutrition = item
      ? { foodName: item.description, calories: getNutrient(208), protein: getNutrient(203), carbs: getNutrient(205), fat: getNutrient(204) }
      : { foodName: foodLabel, calories: 0, protein: 0, carbs: 0, fat: 0 }

    res.json({ ...nutrition, detectedLabel: foodLabel, confidence: labels[0]?.score || 0 })
  } catch (err) {
    console.error('Vision API error:', err)
    res.status(500).json({ error: 'Vision service unavailable' })
  }
})

module.exports = router
