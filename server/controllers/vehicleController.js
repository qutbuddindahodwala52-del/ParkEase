
import Vehicle from '../models/Vehicle.js'
import Location from '../models/Location.js'
import ParkingRecord from '../models/ParkingRecord.js'
import Booking from '../models/Booking.js'

// Check location access
const hasLocationAccess = (user, locationId) => {
  if (user.role === 'admin') return true

  return user.assignedLocations.some(
    id => id.toString() === locationId.toString()
  )
}

// Check management permission
const canManageVehicles = (user) => {
  return ['admin', 'manager'].includes(user.role)
}

// Get all vehicles
export const getVehicles = async (req, res) => {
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

    const vehicles = await Vehicle.find(filter)
      .populate('location', 'name city')
      .sort({ createdAt: -1 })

    res.status(200).json(vehicles)
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Create vehicle
export const createVehicle = async (req, res) => {
  try {
    // Admin, Manager and Staff can add vehicles
    if (!['admin', 'manager', 'staff'].includes(req.user.role)) {
      return res.status(403).json({
        message: 'You are not allowed to add vehicles'
      })
    }

    const {
      vehicleNumber,
      vehicleType,
      ownerName,
      phone,
      location
    } = req.body

    if (
      !vehicleNumber?.trim() ||
      !vehicleType ||
      !ownerName?.trim() ||
      !phone?.trim() ||
      !location
    ) {
      return res.status(400).json({
        message: 'Please fill all required fields'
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
        message: 'Cannot add vehicles to an inactive location'
      })
    }

    const cleanVehicleNumber = vehicleNumber.trim().toUpperCase()

    const existingVehicle = await Vehicle.findOne({
      vehicleNumber: cleanVehicleNumber,
      location
    })

    if (existingVehicle) {
      return res.status(400).json({
        message: 'Vehicle already exists in this location'
      })
    }

    const vehicle = await Vehicle.create({
      vehicleNumber: cleanVehicleNumber,
      vehicleType,
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      location
    })

    res.status(201).json({
      message: 'Vehicle added successfully',
      vehicle
    })
  } catch (error) {
    res.status(error.code === 11000 ? 400 : 500).json({
      message: error.code === 11000
        ? 'Vehicle already exists'
        : error.message
    })
  }
}

// Update vehicle
export const updateVehicle = async (req, res) => {
  try {
    if (!canManageVehicles(req.user)) {
      return res.status(403).json({
        message: 'Only admin and managers can update vehicles'
      })
    }

    const vehicle = await Vehicle.findById(req.params.id)

    if (!vehicle) {
      return res.status(404).json({
        message: 'Vehicle not found'
      })
    }

    if (!hasLocationAccess(req.user, vehicle.location)) {
      return res.status(403).json({
        message: 'Access denied'
      })
    }

    const {
      vehicleNumber,
      vehicleType,
      ownerName,
      phone
    } = req.body

    if (vehicleNumber !== undefined) {
      if (!vehicleNumber.trim()) {
        return res.status(400).json({
          message: 'Vehicle number cannot be empty'
        })
      }

      const cleanVehicleNumber = vehicleNumber.trim().toUpperCase()

      const duplicateVehicle = await Vehicle.findOne({
        vehicleNumber: cleanVehicleNumber,
        location: vehicle.location,
        _id: { $ne: vehicle._id }
      })

      if (duplicateVehicle) {
        return res.status(400).json({
          message: 'Vehicle already exists in this location'
        })
      }

      vehicle.vehicleNumber = cleanVehicleNumber
    }

    if (vehicleType !== undefined) {
      vehicle.vehicleType = vehicleType
    }

    if (ownerName !== undefined) {
      if (!ownerName.trim()) {
        return res.status(400).json({
          message: 'Owner name cannot be empty'
        })
      }

      vehicle.ownerName = ownerName.trim()
    }

    if (phone !== undefined) {
      if (!phone.trim()) {
        return res.status(400).json({
          message: 'Phone cannot be empty'
        })
      }

      vehicle.phone = phone.trim()
    }

    await vehicle.save()

    res.status(200).json({
      message: 'Vehicle updated successfully',
      vehicle
    })
  } catch (error) {
    res.status(error.code === 11000 ? 400 : 500).json({
      message: error.code === 11000
        ? 'Vehicle already exists'
        : error.message
    })
  }
}

// Delete vehicle
export const deleteVehicle = async (req, res) => {
  try {
    if (!canManageVehicles(req.user)) {
      return res.status(403).json({
        message: 'Only admin and managers can delete vehicles'
      })
    }

    const vehicle = await Vehicle.findById(req.params.id)

    if (!vehicle) {
      return res.status(404).json({
        message: 'Vehicle not found'
      })
    }

    if (!hasLocationAccess(req.user, vehicle.location)) {
      return res.status(403).json({
        message: 'Access denied'
      })
    }

    const [hasRecords, hasBookings] = await Promise.all([
      ParkingRecord.exists({ vehicle: vehicle._id }),
      Booking.exists({
        vehicleNumber: vehicle.vehicleNumber,
        location: vehicle.location
      })
    ])

    if (hasRecords || hasBookings) {
      return res.status(400).json({
        message: 'Vehicle has booking or parking history and cannot be deleted'
      })
    }

    await vehicle.deleteOne()

    res.status(200).json({
      message: 'Vehicle deleted successfully'
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
