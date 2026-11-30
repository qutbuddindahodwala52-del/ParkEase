
import mongoose from 'mongoose'

const parkingRecordSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true
    },

    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      required: true
    },

    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingSlot',
      required: true
    },

    entryTime: {
      type: Date,
      default: Date.now
    },

    exitTime: {
      type: Date,
      default: null
    },

    totalAmount: {
      type: Number,
      default: 0
    },

    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid'],
      default: 'Pending'
    },

    status: {
      type: String,
      enum: ['Active', 'Completed'],
      default: 'Active'
    }
  },
  {
    timestamps: true
  }
)

const ParkingRecord = mongoose.model(
  'ParkingRecord',
  parkingRecordSchema
)

export default ParkingRecord
