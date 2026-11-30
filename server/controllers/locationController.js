
import Location from '../models/Location.js'
import ParkingSlot from '../models/ParkingSlot.js'
import Vehicle from '../models/Vehicle.js'
import Booking from '../models/Booking.js'
import ParkingRecord from '../models/ParkingRecord.js'
import Payment from '../models/Payment.js'
import User from '../models/User.js'

// Get all locations
export const getLocations = async (req, res) => {
  try {
    let filter = {}

    if (req.user.role !== 'admin') {
      filter._id = { $in: req.user.assignedLocations }
    }

    const locations = await Location.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })

    res.status(200).json(locations)
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Create location
export const createLocation = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Only admin can create locations'
      })
    }

    const {
      name,
      address,
      city,
      totalSlots,
      hourlyRate
    } = req.body

    if (
      !name?.trim() ||
      !address?.trim() ||
      !city?.trim() ||
      totalSlots == null ||
      hourlyRate == null
    ) {
      return res.status(400).json({
        message: 'Please fill all required fields'
      })
    }

    const location = await Location.create({
      name: name.trim(),
      address: address.trim(),
      city: city.trim(),
      totalSlots,
      hourlyRate,
      createdBy: req.user._id
    })

    res.status(201).json({
      message: 'Location created successfully',
      location
    })
  } catch (error) {
    res.status(400).json({
      message: error.message
    })
  }
}

// Update location
export const updateLocation = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Only admin can update locations'
      })
    }

    const { name, address, city, totalSlots, hourlyRate, status } = req.body

    const updates = {}

    if (name !== undefined) updates.name = name.trim()
    if (address !== undefined) updates.address = address.trim()
    if (city !== undefined) updates.city = city.trim()
    if (totalSlots !== undefined) updates.totalSlots = totalSlots
    if (hourlyRate !== undefined) updates.hourlyRate = hourlyRate
    if (status !== undefined) updates.status = status

    const location = await Location.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    )

    if (!location) {
      return res.status(404).json({
        message: 'Location not found'
      })
    }

    res.status(200).json({
      message: 'Location updated successfully',
      location
    })
  } catch (error) {
    res.status(400).json({
      message: error.message
    })
  }
}

// Delete location
export const deleteLocation = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Only admin can delete locations'
      })
    }

    const location = await Location.findById(req.params.id)

    if (!location) {
      return res.status(404).json({
        message: 'Location not found'
      })
    }

    const locationId = location._id

    const [
      slots,
      vehicles,
      bookings,
      parkingRecords,
      payments,
      assignedUsers
    ] = await Promise.all([
      ParkingSlot.exists({ location: locationId }),
      Vehicle.exists({ location: locationId }),
      Booking.exists({ location: locationId }),
      ParkingRecord.exists({ location: locationId }),
      Payment.exists({ location: locationId }),
      User.exists({ assignedLocations: locationId })
    ])

    if (
      slots ||
      vehicles ||
      bookings ||
      parkingRecords ||
      payments ||
      assignedUsers
    ) {
      return res.status(400).json({
        message: 'Cannot delete this location because it has related records or assigned users. Remove those dependencies first.'
      })
    }

    await Location.findByIdAndDelete(locationId)

    res.status(200).json({
      message: 'Location deleted successfully'
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
