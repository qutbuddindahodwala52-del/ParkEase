
import Payment from '../models/Payment.js'
import Booking from '../models/Booking.js'
import ParkingRecord from '../models/ParkingRecord.js'

// Check location access
const hasLocationAccess = (user, locationId) => {
  if (user.role === 'admin') return true

  return user.assignedLocations.some(
    id => id.toString() === locationId.toString()
  )
}

// Check payment management permission
const canManagePayments = (user) => {
  return ['admin', 'manager'].includes(user.role)
}

// Get All Payments
export const getPayments = async (req, res) => {
  try {
    let filter = {}

    if (req.user.role !== 'admin') {
      filter.location = { $in: req.user.assignedLocations }
    }

    const payments = await Payment.find(filter)
      .populate('user', 'name email')
      .populate('location', 'name city')
      .populate('booking')
      .populate('parkingRecord')
      .sort({ createdAt: -1 })

    res.status(200).json(payments)
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Create Payment
export const createPayment = async (req, res) => {
  try {
    const {
      bookingId,
      parkingRecordId,
      paymentMethod,
      transactionId
    } = req.body

    if (
      (!bookingId && !parkingRecordId) ||
      (bookingId && parkingRecordId) ||
      !paymentMethod
    ) {
      return res.status(400).json({
        message: 'Provide one booking or parking record and payment method'
      })
    }

    if (!['Cash', 'Card', 'UPI'].includes(paymentMethod)) {
      return res.status(400).json({
        message: 'Invalid payment method'
      })
    }

    let locationId
    let amount
    let paymentFilter

    if (bookingId) {
      const booking = await Booking.findById(bookingId)

      if (!booking) {
        return res.status(404).json({
          message: 'Booking not found'
        })
      }

      if (!['Pending', 'Confirmed'].includes(booking.status)) {
        return res.status(400).json({
          message: 'This booking cannot be paid'
        })
      }

      locationId = booking.location
      amount = booking.amount

      paymentFilter = {
        booking: bookingId,
        status: { $in: ['Pending', 'Completed'] }
      }
    } else {
      const record = await ParkingRecord.findById(parkingRecordId)

      if (!record) {
        return res.status(404).json({
          message: 'Parking record not found'
        })
      }

      if (record.status !== 'Completed') {
        return res.status(400).json({
          message: 'Vehicle must exit before payment'
        })
      }

      if (record.paymentStatus === 'Paid') {
        return res.status(400).json({
          message: 'Parking payment is already completed'
        })
      }

      locationId = record.location
      amount = record.totalAmount

      paymentFilter = {
        parkingRecord: parkingRecordId,
        status: { $in: ['Pending', 'Completed'] }
      }
    }

    if (!hasLocationAccess(req.user, locationId)) {
      return res.status(403).json({
        message: 'Access denied to this location'
      })
    }

    // Prevent duplicate pending or completed payments
    const existingPayment = await Payment.findOne(paymentFilter)

    if (existingPayment) {
      return res.status(400).json({
        message: 'A pending or completed payment already exists for this record'
      })
    }

    const payment = await Payment.create({
      user: req.user._id,
      location: locationId,
      booking: bookingId || null,
      parkingRecord: parkingRecordId || null,
      amount,
      paymentMethod,
      transactionId: transactionId?.trim() || null,
      status: 'Pending'
    })

    res.status(201).json({
      message: 'Payment record created successfully',
      payment
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Update Payment Status
export const updatePaymentStatus = async (req, res) => {
  try {
    if (!canManagePayments(req.user)) {
      return res.status(403).json({
        message: 'Only admin and managers can update payment status'
      })
    }

    const { status } = req.body

    if (!['Completed', 'Failed'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid payment status'
      })
    }

    const payment = await Payment.findById(req.params.id)

    if (!payment) {
      return res.status(404).json({
        message: 'Payment not found'
      })
    }

    if (!hasLocationAccess(req.user, payment.location)) {
      return res.status(403).json({
        message: 'Access denied to this location'
      })
    }

    if (payment.status !== 'Pending') {
      return res.status(400).json({
        message: 'Payment status can no longer be updated'
      })
    }

    // Verify linked record still exists before completing payment
    if (status === 'Completed' && payment.parkingRecord) {
      const record = await ParkingRecord.findById(payment.parkingRecord)

      if (!record || record.status !== 'Completed') {
        return res.status(400).json({
          message: 'Completed parking record not found'
        })
      }

      if (record.paymentStatus === 'Paid') {
        return res.status(400).json({
          message: 'Parking payment is already completed'
        })
      }

      await ParkingRecord.findByIdAndUpdate(
        record._id,
        { $set: { paymentStatus: 'Paid' } }
      )
    }

    if (status === 'Completed' && payment.booking) {
      const booking = await Booking.findById(payment.booking)

      if (!booking || !['Pending', 'Confirmed'].includes(booking.status)) {
        return res.status(400).json({
          message: 'Booking cannot be confirmed'
        })
      }

      await Booking.findByIdAndUpdate(
        booking._id,
        { $set: { status: 'Confirmed' } }
      )
    }

    // Update payment status
    payment.status = status

    await payment.save()

    res.status(200).json({
      message: 'Payment status updated successfully',
      payment
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
