
import express from 'express'

import {
  getAllCourses,
  getMyCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../controllers/courseController.js'

import {
  authenticateUser,
  authorizeInstructor,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Public route: View all published courses
router.get('/', getAllCourses)

// All routes below require login AND approved instructor status
router.use(authenticateUser, authorizeInstructor)

// View courses created by logged-in instructor
router.get('/my-courses', getMyCourses)

// Create a course
router.post('/', createCourse)

// Update a course
router.put('/:id', updateCourse)

// Delete a course
router.delete('/:id', deleteCourse)

export default router
