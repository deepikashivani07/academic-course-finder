
import express from 'express'

import {
  getAdminAnalytics,
  getInstructorAnalytics,
  getStudentAnalytics,
} from '../controllers/analyticsController.js'

import {
  authenticateUser,
  authorizeAdmin,
  authorizeInstructor,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Admin analytics
router.get(
  '/admin',
  authenticateUser,
  authorizeAdmin,
  getAdminAnalytics
)

// Instructor analytics
router.get(
  '/instructor',
  authenticateUser,
  authorizeInstructor,
  getInstructorAnalytics
)

// Student analytics
router.get(
  '/student',
  authenticateUser,
  getStudentAnalytics
)

export default router
