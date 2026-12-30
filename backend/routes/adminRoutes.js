
import express from 'express'

import {
  getAllInstructors,
  getPendingInstructors,
  approveInstructor,
  rejectInstructor,
} from '../controllers/adminController.js'

import {
  getAllCoursesForAdmin,
} from '../controllers/courseController.js'

import {
  authenticateUser,
  authorizeAdmin,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// All admin routes require authentication and admin privileges
router.use(authenticateUser, authorizeAdmin)

// Get all instructor applications
router.get('/instructors', getAllInstructors)

// Get all courses for admin
router.get('/courses', getAllCoursesForAdmin)

// Get pending instructor applications
router.get('/instructors/pending', getPendingInstructors)

// Approve instructor
router.put('/instructors/:id/approve', approveInstructor)

// Reject instructor
router.put('/instructors/:id/reject', rejectInstructor)

export default router
