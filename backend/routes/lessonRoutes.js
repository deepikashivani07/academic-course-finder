
import express from 'express'

import {
  createLesson,
  updateLesson,
  deleteLesson,
  getCourseLessons,
  updateLessonProgress,
  getCourseProgress,
} from '../controllers/lessonController.js'

import {
  authenticateUser,
  authorizeInstructor,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Instructor manages lessons in their courses
router.post(
  '/course/:courseId',
  authenticateUser,
  authorizeInstructor,
  createLesson
)

router.put(
  '/course/:courseId/:lessonId',
  authenticateUser,
  authorizeInstructor,
  updateLesson
)

router.delete(
  '/course/:courseId/:lessonId',
  authenticateUser,
  authorizeInstructor,
  deleteLesson
)

// Student or course instructor views lessons
router.get(
  '/course/:courseId',
  authenticateUser,
  getCourseLessons
)

// Student updates lesson completion
router.put(
  '/progress/:lessonId',
  authenticateUser,
  updateLessonProgress
)

// Student views learning progress
router.get(
  '/progress/course/:courseId',
  authenticateUser,
  getCourseProgress
)

export default router
