
import ParkingSlot from '../models/ParkingSlot.js'
import Location from '../models/Location.js'
import Booking from '../models/Booking.js'
import ParkingRecord from '../models/ParkingRecord.js'

// Check location access
const hasLocationAccess = (user, locationId) => {
  if (user.role === 'admin') return true

  return user.assignedLocations.some(
    id => id.toString() === locationId.toString()
  )
}

// Check management permission
const canManageSlots = (user) => {
  return ['admin', 'manager'].includes(user.role)
}

// Get parking slots
export const getParkingSlots = async (req, res) => {
  try {
    const { locationId } = req.query

    let filter = {}

    if (req.user.role !== 'admin') {
      filter.location = { $in: req.user.assignedLocations }
    }

    if (locationId) {
      if (!hasLocationAccess(req.user, locationId)) {
        return res.status(403).json({
          message: 'Access denied to this location'
        })
      }

      filter.location = locationId
    }

    const slots = await ParkingSlot.find(filter)
      .populate('location', 'name city')
      .sort({ slotNumber: 1 })

    res.status(200).json(slots)
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Create parking slot
export const createParkingSlot = async (req, res) => {
  try {
    if (!canManageSlots(req.user)) {
      return res.status(403).json({
        message: 'Only admin and managers can create parking slots'
      })
    }

    const {
      slotNumber,
      location,
      vehicleType,
      floor
    } = req.body

    if (!slotNumber?.trim() || !location) {
      return res.status(400).json({
        message: 'Slot number and location are required'
      })
    }

    if (!hasLocationAccess(req.user, location)) {
      return res.status(403).json({
        message: 'Access denied to this location'
      })
    }

    const locationExists = await Location.findById(location)

    if (!locationExists) {
      return res.status(404).json({
        message: 'Location not found'
      })
    }

    if (locationExists.status !== 'Active') {
      return res.status(400).json({
        message: 'Cannot add slots to an inactive location'
      })
    }

    const cleanSlotNumber = slotNumber.trim()

    const existingSlot = await ParkingSlot.findOne({
      slotNumber: cleanSlotNumber,
      location
    })

    if (existingSlot) {
      return res.status(400).json({
        message: 'Slot already exists in this location'
      })
    }

    const slot = await ParkingSlot.create({
      slotNumber: cleanSlotNumber,
      location,
      vehicleType,
      floor
    })

    res.status(201).json({
      message: 'Parking slot created successfully',
      slot
    })
  } catch (error) {
    res.status(error.code === 11000 ? 400 : 500).json({
      message: error.code === 11000
        ? 'Slot already exists in this location'
        : error.message
    })
  }
}

// Update parking slot
export const updateParkingSlot = async (req, res) => {
  try {
    if (!canManageSlots(req.user)) {
      return res.status(403).json({
        message: 'Only admin and managers can update parking slots'
      })
    }

    const slot = await ParkingSlot.findById(req.params.id)

    if (!slot) {
      return res.status(404).json({
        message: 'Parking slot not found'
      })
    }

    if (!hasLocationAccess(req.user, slot.location)) {
      return res.status(403).json({
        message: 'Access denied'
      })
    }

    const { slotNumber, vehicleType, floor } = req.body

    if (
      slot.status !== 'Available' &&
      (
        slotNumber !== undefined ||
        vehicleType !== undefined ||
        floor !== undefined
      )
    ) {
      return res.status(400).json({
        message: 'Only available slots can be edited'
      })
    }

    if (slotNumber !== undefined) {
      if (!slotNumber.trim()) {
        return res.status(400).json({
          message: 'Slot number cannot be empty'
        })
      }

      const cleanSlotNumber = slotNumber.trim()

      const duplicateSlot = await ParkingSlot.findOne({
        slotNumber: cleanSlotNumber,
        location: slot.location,
        _id: { $ne: slot._id }
      })

      if (duplicateSlot) {
        return res.status(400).json({
          message: 'Slot already exists in this location'
        })
      }

      slot.slotNumber = cleanSlotNumber
    }

    if (vehicleType !== undefined) {
      slot.vehicleType = vehicleType
    }

    if (floor !== undefined) {
      slot.floor = floor
    }

    await slot.save()

    res.status(200).json({
      message: 'Parking slot updated successfully',
      slot
    })
  } catch (error) {
    res.status(error.code === 11000 ? 400 : 400).json({
      message: error.code === 11000
        ? 'Slot already exists in this location'
        : error.message
    })
  }
}

// Delete parking slot
export const deleteParkingSlot = async (req, res) => {
  try {
    if (!canManageSlots(req.user)) {
      return res.status(403).json({
        message: 'Only admin and managers can delete parking slots'
      })
    }

    const slot = await ParkingSlot.findById(req.params.id)

    if (!slot) {
      return res.status(404).json({
        message: 'Parking slot not found'
      })
    }

    if (!hasLocationAccess(req.user, slot.location)) {
      return res.status(403).json({
        message: 'Access denied'
      })
    }

    if (slot.status !== 'Available') {
      return res.status(400).json({
        message: 'Only available slots can be deleted'
      })
    }

    const [existingBooking, existingRecord] = await Promise.all([
      Booking.exists({ slot: slot._id }),
      ParkingRecord.exists({ slot: slot._id })
    ])

    if (existingBooking || existingRecord) {
      return res.status(400).json({
        message: 'Cannot delete this slot because it has booking or parking history'
      })
    }

    await slot.deleteOne()

    res.status(200).json({
      message: 'Parking slot deleted successfully'
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
