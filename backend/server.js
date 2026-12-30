import pool from './config/db.js'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/authRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import courseRoutes from './routes/courseRoutes.js'
import enrollmentRoutes from './routes/enrollmentRoutes.js'
import reviewRoutes from './routes/reviewRoutes.js'
import lessonRoutes from './routes/lessonRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import analyticsRoutes from './routes/analyticsRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
}))

app.use(express.json({ limit: '5mb' }))

// Authentication routes
app.use('/api/auth', authRoutes)

// Admin routes
app.use('/api/admin', adminRoutes)

// Course routes
app.use('/api/courses', courseRoutes)

// Enrollment routes
app.use('/api/enrollments', enrollmentRoutes)

// Review routes
app.use('/api/reviews', reviewRoutes)

// Lesson and learning progress routes
app.use('/api/lessons', lessonRoutes)

// Payment routes
app.use('/api/payments', paymentRoutes)

// Notification routes
app.use('/api/notifications', notificationRoutes)

// Analytics routes
app.use('/api/analytics', analyticsRoutes)

// Test route
app.get('/', (req, res) => {
  res.send('CourseFinder Backend is running!')
})

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'CourseFinder API is working!',
  })
})

// Test PostgreSQL connection
app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT NOW() AS current_time'
    )

    res.json({
      success: true,
      message: 'PostgreSQL connected successfully!',
      time: result.rows[0].current_time,
    })
  } catch (error) {
    console.error('Database connection error:', error.message)

    res.status(500).json({
      success: false,
      message: 'Database connection failed.',
    })
  }
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
