require('dotenv').config()
const express   = require('express')
const cors      = require('cors')
const path      = require('path')
const rateLimit = require('express-rate-limit')

const app = express()

// ─── CORS (only needed for local dev) ─────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
}))

app.use(express.json({ limit: '1mb' }))

// ─── Rate Limiting ────────────────────────────────────────
const apiLimiter  = rateLimit({ windowMs: 60000, max: 60,  message: { error: 'Too many requests.' } })
const chatLimiter = rateLimit({ windowMs: 60000, max: 20,  message: { error: 'Chat rate limit reached.' } })

app.use('/api/', apiLimiter)
app.use('/api/chat',            chatLimiter)
app.use('/api/recommendations', chatLimiter)

// ─── API Routes ───────────────────────────────────────────
app.use('/api/chat',            require('./routes/chat'))
app.use('/api/nutrition',       require('./routes/nutrition'))
app.use('/api/vision',          require('./routes/vision'))
app.use('/api/nlp',             require('./routes/nlp'))
app.use('/api/recommendations', require('./routes/recommendations'))

// ─── Health check ─────────────────────────────────────────
app.get('/health', (_, res) => res.json({
  status: 'ok',
  gemini: !!process.env.GEMINI_API_KEY,
  usda:   !!process.env.USDA_API_KEY,
}))

// ─── Serve React frontend (production) ────────────────────
const frontendDist = path.join(__dirname, 'public')
app.use(express.static(frontendDist))

// React Router — send all non-API routes to index.html
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'))
})

// ─── Global error handler ─────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 8080
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
