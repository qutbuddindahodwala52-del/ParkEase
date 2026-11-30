
import express from 'express'

import {
  getLocations,
  createLocation,
  updateLocation,
  deleteLocation
} from '../controllers/locationController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// Get all locations
router.get('/', protect, getLocations)

// Create location
router.post('/', protect, createLocation)

// Update location
router.put('/:id', protect, updateLocation)

// Delete location
router.delete('/:id', protect, deleteLocation)

export default router
