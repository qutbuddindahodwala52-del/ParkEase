
import express from 'express'

import {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle
} from '../controllers/vehicleController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// Get all vehicles
router.get('/', protect, getVehicles)

// Add vehicle
router.post('/', protect, createVehicle)

// Update vehicle
router.put('/:id', protect, updateVehicle)

// Delete vehicle
router.delete('/:id', protect, deleteVehicle)

export default router
