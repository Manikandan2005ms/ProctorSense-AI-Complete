import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import rateLimit from 'express-rate-limit'

import { connectDB } from './config/db.js'
import authRoutes from './routes/auth.js'
import examRoutes from './routes/exam.js'
import violationRoutes from './routes/violation.js'
import resultRoutes from './routes/result.js'
import dashboardRoutes from './routes/dashboard.js'
import questionRoutes from './routes/question.js'
import adminRoutes from './routes/admin.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Security
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: ['http://localhost:3000'], credentials: true }))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, message: 'Too many requests' }))

// Middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(morgan('dev'))

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/exam', examRoutes)
app.use('/api/violations', violationRoutes)
app.use('/api/results', resultRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/questions', questionRoutes)
app.use('/api/admin', adminRoutes)

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', service: 'ProctorSense API' }))

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  })
})

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 ProctorSense API running on port ${PORT}`))
})
