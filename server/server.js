
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db.js'

import authRoutes from './routes/authRoutes.js'
import locationRoutes from './routes/locationRoutes.js'
import parkingSlotRoutes from './routes/parkingSlotRoutes.js'
import vehicleRoutes from './routes/vehicleRoutes.js'
import parkingRecordRoutes from './routes/parkingRecordRoutes.js'
import bookingRoutes from './routes/bookingRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import userRoutes from './routes/userRoutes.js'

dotenv.config()

connectDB()

const app = express()

// CORS Configuration
app.use(cors({
  origin: [
    'https://park-ease-eta.vercel.app',
    'http://localhost:5173'
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json())

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/locations', locationRoutes)
app.use('/api/parking-slots', parkingSlotRoutes)
app.use('/api/vehicles', vehicleRoutes)
app.use('/api/parking-records', parkingRecordRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/users', userRoutes)

// Test route
app.get('/', (req, res) => {
  res.send('ParkEase API is running!')
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`ParkEase server running on port ${PORT}`)
})
