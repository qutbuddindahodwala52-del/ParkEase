
import mongoose from 'mongoose'

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },

    vehicleType: {
      type: String,
      enum: ['Car', 'Bike'],
      required: true
    },

    ownerName: {
      type: String,
      required: true
    },

    phone: {
      type: String,
      required: true
    },

    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      required: true
    }
  },
  {
    timestamps: true
  }
)

const Vehicle = mongoose.model('Vehicle', vehicleSchema)

export default Vehicle
