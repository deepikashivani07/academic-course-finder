
import express from 'express'

import {
  createPaymentOrder,
  verifyPayment,
} from '../controllers/paymentController.js'

import {
  authenticateUser,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Create a payment order
router.post(
  '/create-order',
  authenticateUser,
  createPaymentOrder
)

// Verify a completed payment
router.post(
  '/verify',
  authenticateUser,
  verifyPayment
)

export default router
