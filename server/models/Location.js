
import mongoose from 'mongoose'

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      required: true
    },

    city: {
      type: String,
      required: true
    },

    totalSlots: {
      type: Number,
      required: true,
      min: 1
    },

    hourlyRate: {
      type: Number,
      required: true,
      min: 0
    },

    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
)

const Location = mongoose.model('Location', locationSchema)

export default Location
