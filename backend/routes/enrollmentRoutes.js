
import express from 'express'

import {
  enrollInCourse,
  getMyEnrollments,
  getCourseStudents,
} from '../controllers/enrollmentController.js'

import {
  authenticateUser,
  authorizeInstructor,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Student enrollment routes
router.post(
  '/',
  authenticateUser,
  enrollInCourse
)

router.get(
  '/my-enrollments',
  authenticateUser,
  getMyEnrollments
)

// Instructor views students enrolled in their course
router.get(
  '/course/:courseId/students',
  authenticateUser,
  authorizeInstructor,
  getCourseStudents
)

export default router
