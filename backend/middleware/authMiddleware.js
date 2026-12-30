
import jwt from 'jsonwebtoken'
import pool from '../config/db.js'

// Verify whether the user is logged in
export const authenticateUser = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      })
    }

    const token = authHeader.split(' ')[1]

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    req.user = decoded

    next()

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    })
  }
}


// Check whether the logged-in user is an admin
export const authorizeAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.',
    })
  }

  next()
}


// Check whether the logged-in user is an approved instructor
export const authorizeInstructor = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id
       FROM users
       WHERE id = $1
       AND role = 'instructor'
       AND status = 'approved'`,
      [req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only approved instructors can manage courses.',
      })
    }

    next()

  } catch (error) {
    console.error('Instructor authorization error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to verify instructor permissions.',
    })
  }
}
