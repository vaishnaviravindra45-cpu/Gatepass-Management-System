
import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import authRoutes from './routes/authRoutes.js'
import visitorRoutes from './routes/visitorRoutes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

app.use(cors({
  origin: process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',')
    : true
}))

app.use(express.json())

// Serve uploaded visitor profile photos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', service: 'GatePass API' })
)

app.use('/api/auth', authRoutes)
app.use('/api/visitors', visitorRoutes)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ message: 'Server error' })
})

const PORT = process.env.PORT || 5000

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error('Missing MONGO_URI or JWT_SECRET in server/.env')
  process.exit(1)
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, '0.0.0.0', () =>
    console.log(`GatePass API running on ${PORT}`)
  ))
  .catch(err => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })
