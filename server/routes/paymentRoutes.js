
import express from 'express'

import {
  getPayments,
  createPayment,
  updatePaymentStatus
} from '../controllers/paymentController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// Get all payments
router.get('/', protect, getPayments)

// Create payment
router.post('/', protect, createPayment)

// Update payment status
router.put('/:id/status', protect, updatePaymentStatus)

export default router
