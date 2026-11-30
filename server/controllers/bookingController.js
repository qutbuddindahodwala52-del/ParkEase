
import Booking from '../models/Booking.js'
import Location from '../models/Location.js'
import ParkingSlot from '../models/ParkingSlot.js'

// Check location access
const hasLocationAccess = (user, locationId) => {
  if (user.role === 'admin') return true

  return user.assignedLocations.some(
    id => id.toString() === locationId.toString()
  )
}

// Check management permission
const canManageBookings = (user) => {
  return ['admin', 'manager'].includes(user.role)
}

// Get All Bookings
export const getBookings = async (req, res) => {
  try {
    let filter = {}

    if (req.user.role !== 'admin') {
      filter.location = { $in: req.user.assignedLocations }
    }

    const bookings = await Booking.find(filter)
      .populate('location', 'name city')
      .populate('slot', 'slotNumber floor')
      .sort({ createdAt: -1 })

    res.status(200).json(bookings)
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Create Booking
export const createBooking = async (req, res) => {
  try {
    if (!canManageBookings(req.user)) {
      return res.status(403).json({
        message: 'Only admin and managers can create bookings'
      })
    }

    const {
      customerName,
      phone,
      vehicleNumber,
      vehicleType,
      locationId,
      slotId,
      bookingDate,
      startTime,
      endTime
    } = req.body

    if (
      !customerName?.trim() ||
      !phone?.trim() ||
      !vehicleNumber?.trim() ||
      !vehicleType ||
      !locationId ||
      !slotId ||
      !bookingDate ||
      !startTime ||
      !endTime
    ) {
      return res.status(400).json({
        message: 'Please provide all booking details'
      })
    }

    if (!hasLocationAccess(req.user, locationId)) {
      return res.status(403).json({
        message: 'Access denied to this location'
      })
    }

    const location = await Location.findById(locationId)

    const slot = await ParkingSlot.findOne({
      _id: slotId,
      location: locationId
    })

    if (!location || !slot) {
      return res.status(404).json({
        message: 'Location or parking slot not found'
      })
    }

    if (location.status !== 'Active') {
      return res.status(400).json({
        message: 'This location is inactive'
      })
    }

    if (
      slot.vehicleType !== 'Both' &&
      slot.vehicleType !== vehicleType
    ) {
      return res.status(400).json({
        message: 'This slot does not support this vehicle type'
      })
    }

    if (slot.status !== 'Available') {
      return res.status(400).json({
        message: 'This parking slot is not available'
      })
    }

    // Validate date and time format
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime)
    ) {
      return res.status(400).json({
        message: 'Invalid booking date or time format'
      })
    }

    const start = new Date(`${bookingDate}T${startTime}:00`)
    const end = new Date(`${bookingDate}T${endTime}:00`)

    // Check that date is a real calendar date
    if (
      isNaN(start.getTime()) ||
      isNaN(end.getTime()) ||
      start.toISOString().slice(0, 10) !== bookingDate
    ) {
      return res.status(400).json({
        message: 'Invalid booking date'
      })
    }

    if (end <= start || start <= new Date()) {
      return res.status(400).json({
        message: 'Please select a valid future booking time'
      })
    }

    // Check overlapping bookings
    const overlappingBooking = await Booking.findOne({
      slot: slotId,
      bookingDate,
      status: { $in: ['Pending', 'Confirmed'] },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime }
    })

    if (overlappingBooking) {
      return res.status(400).json({
        message: 'This slot is already booked for this time'
      })
    }

    // Calculate booking amount on server
    const duration =
      (end.getTime() - start.getTime()) / (1000 * 60 * 60)

    const amount = Math.ceil(duration) * location.hourlyRate

    const booking = await Booking.create({
      customerName: customerName.trim(),
      phone: phone.trim(),
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      vehicleType,
      location: locationId,
      slot: slotId,
      bookingDate,
      startTime,
      endTime,
      amount
    })

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Update Booking Status
export const updateBookingStatus = async (req, res) => {
  try {
    if (!canManageBookings(req.user)) {
      return res.status(403).json({
        message: 'Only admin and managers can update booking status'
      })
    }

    const { status } = req.body

    const booking = await Booking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      })
    }

    if (!hasLocationAccess(req.user, booking.location)) {
      return res.status(403).json({
        message: 'Access denied to this location'
      })
    }

    const validTransitions = {
      Pending: ['Confirmed', 'Cancelled'],
      Confirmed: ['Cancelled', 'Completed'],
      Cancelled: [],
      Completed: []
    }

    if (!validTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        message: 'Invalid booking status transition'
      })
    }

    booking.status = status

    await booking.save()

    res.status(200).json({
      message: 'Booking status updated successfully',
      booking
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
