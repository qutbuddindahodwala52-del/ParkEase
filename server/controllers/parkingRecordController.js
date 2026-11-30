
import ParkingRecord from '../models/ParkingRecord.js'
import ParkingSlot from '../models/ParkingSlot.js'
import Vehicle from '../models/Vehicle.js'
import Location from '../models/Location.js'

// Check location access
const hasLocationAccess = (user, locationId) => {
  if (user.role === 'admin') return true

  return user.assignedLocations.some(
    id => id.toString() === locationId.toString()
  )
}

// Get parking records
export const getParkingRecords = async (req, res) => {
  try {
    let filter = {}

    if (req.user.role !== 'admin') {
      filter.location = { $in: req.user.assignedLocations }
    }

    const records = await ParkingRecord.find(filter)
      .populate('vehicle')
      .populate('location', 'name city hourlyRate')
      .populate('slot', 'slotNumber floor')
      .sort({ createdAt: -1 })

    res.status(200).json(records)
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Vehicle Entry
export const vehicleEntry = async (req, res) => {
  let reservedSlot = null

  try {
    const { vehicleId, slotId } = req.body

    if (!vehicleId || !slotId) {
      return res.status(400).json({
        message: 'Vehicle and parking slot are required'
      })
    }

    const vehicle = await Vehicle.findById(vehicleId)
    const slot = await ParkingSlot.findById(slotId)

    if (!vehicle || !slot) {
      return res.status(404).json({
        message: 'Vehicle or parking slot not found'
      })
    }

    if (!hasLocationAccess(req.user, slot.location)) {
      return res.status(403).json({
        message: 'Access denied to this location'
      })
    }

    if (vehicle.location.toString() !== slot.location.toString()) {
      return res.status(400).json({
        message: 'Vehicle and parking slot must belong to the same location'
      })
    }

    const location = await Location.findById(slot.location)

    if (!location || location.status !== 'Active') {
      return res.status(400).json({
        message: 'Parking location is inactive or unavailable'
      })
    }

    if (
      slot.vehicleType !== 'Both' &&
      slot.vehicleType !== vehicle.vehicleType
    ) {
      return res.status(400).json({
        message: 'This slot does not support this vehicle type'
      })
    }

    const activeRecord = await ParkingRecord.findOne({
      vehicle: vehicleId,
      status: 'Active'
    })

    if (activeRecord) {
      return res.status(400).json({
        message: 'Vehicle is already parked'
      })
    }

    // Reserve slot atomically
    reservedSlot = await ParkingSlot.findOneAndUpdate(
      {
        _id: slotId,
        location: vehicle.location,
        status: 'Available'
      },
      {
        $set: { status: 'Occupied' }
      },
      { new: true }
    )

    if (!reservedSlot) {
      return res.status(400).json({
        message: 'Parking slot is not available'
      })
    }

    const record = await ParkingRecord.create({
      vehicle: vehicleId,
      location: slot.location,
      slot: slotId
    })

    res.status(201).json({
      message: 'Vehicle entry recorded successfully',
      record
    })
  } catch (error) {
    // Release reserved slot if record creation fails
    if (reservedSlot) {
      try {
        await ParkingSlot.updateOne(
          {
            _id: reservedSlot._id,
            status: 'Occupied'
          },
          {
            $set: { status: 'Available' }
          }
        )
      } catch (rollbackError) {
        console.error('Slot rollback failed:', rollbackError.message)
      }
    }

    res.status(500).json({
      message: error.message
    })
  }
}

// Vehicle Exit
export const vehicleExit = async (req, res) => {
  try {
    const record = await ParkingRecord.findById(req.params.id)

    if (!record) {
      return res.status(404).json({
        message: 'Parking record not found'
      })
    }

    if (!hasLocationAccess(req.user, record.location)) {
      return res.status(403).json({
        message: 'Access denied to this location'
      })
    }

    if (record.status !== 'Active') {
      return res.status(400).json({
        message: 'Vehicle has already exited'
      })
    }

    const location = await Location.findById(record.location)

    if (!location) {
      return res.status(404).json({
        message: 'Parking location not found'
      })
    }

    const exitTime = new Date()

    const duration = Math.max(
      1,
      Math.ceil(
        (exitTime.getTime() - new Date(record.entryTime).getTime()) /
        (1000 * 60 * 60)
      )
    )

    const totalAmount = duration * location.hourlyRate

    // Complete record only if it is still active
    const completedRecord = await ParkingRecord.findOneAndUpdate(
      {
        _id: record._id,
        status: 'Active'
      },
      {
        $set: {
          exitTime,
          totalAmount,
          status: 'Completed'
        }
      },
      { new: true }
    )

    if (!completedRecord) {
      return res.status(400).json({
        message: 'Vehicle has already exited'
      })
    }

    // Release parking slot
    await ParkingSlot.findByIdAndUpdate(
      record.slot,
      {
        $set: { status: 'Available' }
      }
    )

    res.status(200).json({
      message: 'Vehicle exit recorded successfully',
      duration,
      totalAmount,
      record: completedRecord
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
