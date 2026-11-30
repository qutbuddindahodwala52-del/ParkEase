
import express from 'express'

import {
  getParkingRecords,
  vehicleEntry,
  vehicleExit
} from '../controllers/parkingRecordController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// Get all parking records
router.get('/', protect, getParkingRecords)

// Vehicle Entry
router.post('/entry', protect, vehicleEntry)

// Vehicle Exit
router.put('/:id/exit', protect, vehicleExit)

export default router
