
import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true
    },

    phone: {
      type: String,
      required: true
    },

    vehicleNumber: {
      type: String,
      required: true,
      uppercase: true
    },

    vehicleType: {
      type: String,
      enum: ['Car', 'Bike'],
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

    bookingDate: {
      type: Date,
      required: true
    },

    startTime: {
      type: String,
      required: true
    },

    endTime: {
      type: String,
      required: true
    },

    amount: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
)

const Booking = mongoose.model('Booking', bookingSchema)

export default Booking
