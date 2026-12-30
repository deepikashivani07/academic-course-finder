
import express from 'express'

import {
  createReview,
  updateReview,
  deleteReview,
  getCourseReviews,
} from '../controllers/reviewController.js'

import {
  authenticateUser,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Anyone can view reviews for a course
router.get('/course/:courseId', getCourseReviews)

// Student review management routes
router.post('/', authenticateUser, createReview)

router.put('/:id', authenticateUser, updateReview)

router.delete('/:id', authenticateUser, deleteReview)

export default router
