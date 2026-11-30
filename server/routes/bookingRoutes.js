
import express from 'express'

import {
  getBookings,
  createBooking,
  updateBookingStatus
} from '../controllers/bookingController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// Get all bookings
router.get('/', protect, getBookings)

// Create new booking
router.post('/', protect, createBooking)

// Update booking status
router.put('/:id/status', protect, updateBookingStatus)

export default router
