
import pool from '../config/db.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { notifyAdmins } from './notificationController.js'

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      institution,
      qualification,
      expertise,
    } = req.body

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      })
    }

    // Only students and instructors can register publicly
    if (!['student', 'instructor'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account type.',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // Check whether email already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [normalizedEmail]
    )

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Instructors require admin approval
    const status = role === 'instructor' ? 'pending' : 'approved'

    // Insert user into database
    const result = await pool.query(
      `INSERT INTO users
       (name, email, password_hash, role, status,
        institution, qualification, expertise)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, email, role, status, institution`,
      [
        name.trim(),
        normalizedEmail,
        passwordHash,
        role,
        status,
        institution || null,
        qualification || null,
        expertise || null,
      ]
    )

    const user = result.rows[0]

    // NOTIFY ADMINS ABOUT NEW REGISTRATION
if (role === 'instructor') {
  await notifyAdmins(
    'New Instructor Registration',
    `${user.name} has registered as an instructor and is awaiting approval.`,
    'registration'
  )
} else if (role === 'student') {
  await notifyAdmins(
    'New Student Registration',
    `${user.name} has registered as a student.`,
    'registration'
  )
}

    return res.status(201).json({
      success: true,
      message: role === 'instructor'
        ? 'Registration successful. Awaiting admin approval.'
        : 'Registration successful.',
      user,
    })

  } catch (error) {
    console.error('Registration error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.',
    })
  }
}


// LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // Find user
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [normalizedEmail]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const user = result.rows[0]

    // Verify password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    )

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // Check account approval
    if (user.status === 'pending') {
      return res.status(403).json({
        success: false,
        message: 'Your instructor account is awaiting admin approval.',
      })
    }

    if (user.status === 'rejected') {
      return res.status(403).json({
        success: false,
        message: 'Your instructor application was rejected.',
      })
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    )

    // Remove password hash from response
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      institution: user.institution,
    }

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: safeUser,
    })

  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.',
    })
  }
}


// GET CURRENT LOGGED-IN USER
export const getCurrentUser = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, status,
              institution, qualification, expertise
       FROM users
       WHERE id = $1`,
      [req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      })
    }

    const user = result.rows[0]

    if (user.status === 'pending' || user.status === 'rejected') {
      return res.status(403).json({
        success: false,
        message: 'Your account is not approved.',
      })
    }

    return res.status(200).json({
      success: true,
      user,
    })
  } catch (error) {
    console.error('Fetch current user error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve user information.',
    })
  }
}

// UPDATE USER PROFILE
export const updateProfile = async (req, res) => {
  try {
    const { name, email, institution, qualification, expertise } = req.body

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // Check whether another account already uses this email
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 AND id != $2',
      [normalizedEmail, req.user.userId]
    )

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered.',
      })
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1,
          email = $2,
          institution = $3,
          qualification = $4,
          expertise = $5
       WHERE id = $5
       RETURNING id, name, email, role, status,
                 institution, expertise`,
      [
        name.trim(),
        normalizedEmail,
        institution || null,
        qualification || null,
        expertise || null,
        req.user.userId,
      ]
    )

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: result.rows[0],
    })
  } catch (error) {
    console.error('Update profile error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update profile.',
    })
  }
}
