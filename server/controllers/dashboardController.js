
import User from '../models/User.js'
import Location from '../models/Location.js'
import ParkingSlot from '../models/ParkingSlot.js'
import Vehicle from '../models/Vehicle.js'
import ParkingRecord from '../models/ParkingRecord.js'
import Booking from '../models/Booking.js'
import Payment from '../models/Payment.js'

export const getDashboardStats = async (req, res) => {
  try {
    let locationFilter = {}

    if (req.user.role !== 'admin') {
      locationFilter = {
        _id: { $in: req.user.assignedLocations }
      }
    }

    const locations = await Location.find(locationFilter).select('_id')

    const locationIds = locations.map(location => location._id)

    const filter = {
      location: { $in: locationIds }
    }

    const [
      totalLocations,
      totalUsers,
      totalSlots,
      availableSlots,
      occupiedSlots,
      totalVehicles,
      activeParking,
      totalBookings,
      totalPayments,
      completedPayments,
      completedPaymentCount,
      pendingPayments,
      failedPayments,
      refundedPayments
    ] = await Promise.all([
      Location.countDocuments(locationFilter),

      req.user.role === 'admin'
        ? User.countDocuments()
        : User.countDocuments({
            assignedLocations: { $in: locationIds }
          }),

      ParkingSlot.countDocuments(filter),

      ParkingSlot.countDocuments({
        ...filter,
        status: 'Available'
      }),

      ParkingSlot.countDocuments({
        ...filter,
        status: 'Occupied'
      }),

      Vehicle.countDocuments(filter),

      ParkingRecord.countDocuments({
        ...filter,
        status: 'Active'
      }),

      Booking.countDocuments(filter),

      Payment.countDocuments(filter),

      Payment.aggregate([
        {
          $match: {
            ...filter,
            status: 'Completed'
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]),

      Payment.countDocuments({
        ...filter,
        status: 'Completed'
      }),

      Payment.countDocuments({
        ...filter,
        status: 'Pending'
      }),

      Payment.countDocuments({
        ...filter,
        status: 'Failed'
      }),

      Payment.countDocuments({
        ...filter,
        status: 'Refunded'
      })
    ])

    res.status(200).json({
      totalLocations,
      totalUsers,
      totalSlots,
      availableSlots,
      occupiedSlots,
      totalVehicles,
      activeParking,
      totalBookings,
      totalPayments,
      totalRevenue: completedPayments[0]?.total || 0,
      completedPaymentCount,
      pendingPayments,
      failedPayments,
      refundedPayments
    })

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
