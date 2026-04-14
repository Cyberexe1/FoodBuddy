require('dotenv').config()
const express   = require('express')
const cors      = require('cors')
const rateLimit = require('express-rate-limit')

const app = express()

// ─── CORS ─────────────────────────────────────────────────
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000',
    process.env.FRONTEND_URL,
  ].filter(Boolean),
}))

app.use(express.json({ limit: '1mb' }))

// ─── Rate Limiting ────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,   // 1 minute
  max: 60,
  message: { error: 'Too many requests, please slow down.' },
})

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,               // stricter for Gemini calls
  message: { error: 'Chat rate limit reached. Please wait a moment.' },
})

app.use('/api/', apiLimiter)
app.use('/api/chat', chatLimiter)
app.use('/api/recommendations', chatLimiter)

// ─── Routes ───────────────────────────────────────────────
app.use('/api/chat',            require('./routes/chat'))
app.use('/api/nutrition',       require('./routes/nutrition'))
app.use('/api/vision',          require('./routes/vision'))
app.use('/api/nlp',             require('./routes/nlp'))
app.use('/api/recommendations', require('./routes/recommendations'))

// ─── Health check ─────────────────────────────────────────
app.get('/health', (_, res) => res.json({
  status: 'ok',
  services: {
    gemini:   !!process.env.GEMINI_API_KEY,
    usda:     !!process.env.USDA_API_KEY,
    firebase: !!process.env.GOOGLE_APPLICATION_CREDENTIALS,
    nlpKey:   !!process.env.GOOGLE_NLP_API_KEY,
  },
}))

// ─── 404 handler ──────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: `Route ${req.path} not found` }))

// ─── Global error handler ─────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`))
