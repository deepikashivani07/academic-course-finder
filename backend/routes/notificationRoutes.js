
import express from 'express'

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../controllers/notificationController.js'

import {
  authenticateUser,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// All notification routes require authentication
router.use(authenticateUser)

// Get logged-in user's notifications
router.get('/', getMyNotifications)

// Mark all notifications as read
router.put('/mark-all-read', markAllNotificationsAsRead)

// Mark one notification as read
router.put('/:id/read', markNotificationAsRead)

// Delete one notification
router.delete('/:id', deleteNotification)

export default router
