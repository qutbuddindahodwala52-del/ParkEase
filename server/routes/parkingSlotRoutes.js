
import express from 'express'

import {
  getParkingSlots,
  createParkingSlot,
  updateParkingSlot,
  deleteParkingSlot
} from '../controllers/parkingSlotController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// Get all parking slots
router.get('/', protect, getParkingSlots)

// Create parking slot
router.post('/', protect, createParkingSlot)

// Update parking slot
router.put('/:id', protect, updateParkingSlot)

// Delete parking slot
router.delete('/:id', protect, deleteParkingSlot)

export default router
