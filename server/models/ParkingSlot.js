
import mongoose from 'mongoose'

const parkingSlotSchema = new mongoose.Schema(
  {
    slotNumber: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      required: true
    },

    vehicleType: {
      type: String,
      enum: ['Car', 'Bike', 'Both'],
      default: 'Both'
    },

    status: {
      type: String,
      enum: ['Available', 'Occupied', 'Reserved'],
      default: 'Available'
    },

    floor: {
      type: String,
      default: 'Ground Floor'
    }
  },
  {
    timestamps: true
  }
)

parkingSlotSchema.index(
  { location: 1, slotNumber: 1 },
  { unique: true }
)

const ParkingSlot = mongoose.model('ParkingSlot', parkingSlotSchema)

export default ParkingSlot
