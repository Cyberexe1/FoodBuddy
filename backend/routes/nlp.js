const express  = require('express')
const language = require('@google-cloud/language')
const router   = express.Router()

const client = new language.LanguageServiceClient()

// POST /api/nlp  { text: "I had two boiled eggs and a banana" }
router.post('/', async (req, res) => {
  const { text } = req.body
  if (!text) return res.status(400).json({ error: 'text is required' })

  try {
    const [result] = await client.analyzeEntities({ document: { content: text, type: 'PLAIN_TEXT' } })
    // Extract food-related entities (CONSUMER_GOOD or OTHER)
    const foodEntities = result.entities
      .filter(e => ['CONSUMER_GOOD', 'OTHER'].includes(e.type) && e.salience > 0.1)
      .map(e => e.name)

    res.json({ entities: foodEntities, raw: result.entities })
  } catch (err) {
    console.error('NLP API error:', err)
    res.status(500).json({ error: 'NLP service unavailable' })
  }
})

module.exports = router
