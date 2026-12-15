import express from 'express'
import brandRoutes from './routes/brandRoutes.js'
import productRoutes from './routes/productRoutes.js'
import contentRoutes from './routes/contentRoutes.js'
import mediaRoutes from './routes/mediaRoutes.js'
import authRoutes from './routes/authRoutes.js'
import newsRoutes from './routes/newsRoutes.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { initializeDefaultAdmin } from './models/userModel.js'

initializeDefaultAdmin()

const app = express()
const allowedOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:5173,http://localhost:4173').split(',').map((origin) => origin.trim())

app.disable('x-powered-by')
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  const origin = req.get('origin')
  if (origin && allowedOrigins.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin)
    res.set('Vary', 'Origin')
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  }
  if (req.method === 'OPTIONS') return res.status(204).end()
  next()
})
app.get(['/health', '/api/health'], (req, res) => res.status(200).json({ status: 'ok' }))
app.use(express.json({ limit: '2mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/marques', brandRoutes)
app.use('/api/produits', productRoutes)
app.use('/api/contenus', contentRoutes)
app.use('/api/media', mediaRoutes)
app.use('/api/actualites', newsRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
