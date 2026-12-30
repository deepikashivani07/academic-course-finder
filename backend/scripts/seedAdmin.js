
import pool from '../config/db.js'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config()

const createAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD is missing from .env')
    }

    if (password.length < 12) {
      throw new Error('Admin password must contain at least 12 characters.')
    }

    // Check whether this email already exists
    const existingUser = await pool.query(
      'SELECT id, role FROM users WHERE email = $1',
      [email]
    )

    if (existingUser.rows.length > 0) {
      throw new Error(
        'This email already exists. Choose a new ADMIN_EMAIL or inspect the existing account.'
      )
    }

    // Hash the admin password
    const passwordHash = await bcrypt.hash(password, 12)

    // Create the admin account
    const result = await pool.query(
      `INSERT INTO users
       (name, email, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, role, status`,
      [
        'CourseFinder Admin',
        email,
        passwordHash,
        'admin',
        'approved',
      ]
    )

    console.log('Admin account created successfully!')
    console.log(result.rows[0])

  } catch (error) {
    console.error('Admin setup failed:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

createAdmin()
