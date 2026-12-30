
import express from 'express'
import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
} from '../controllers/authController.js'

import { authenticateUser } from '../middleware/authMiddleware.js'

const router = express.Router()

// Register a new student or instructor
router.post('/register', registerUser)

// Login an existing user
router.post('/login', loginUser)

// Get currently logged-in user
router.get('/me', authenticateUser, getCurrentUser)

router.put('/profile', authenticateUser, updateProfile)

export default router
