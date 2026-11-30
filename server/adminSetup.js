
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from './models/User.js'

dotenv.config()

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    const existingAdmin = await User.findOne({
      role: 'admin'
    })

    if (existingAdmin) {
      console.log('Admin account already exists')
      process.exit(0)
    }

    const password = process.env.ADMIN_PASSWORD

    if (!password || password.length < 8) {
      throw new Error('Set ADMIN_PASSWORD with at least 8 characters')
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await User.create({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: hashedPassword,
      role: 'admin'
    })

    console.log('Admin account created successfully')

    process.exit(0)
  } catch (error) {
    console.log('Admin setup failed:', error.message)
    process.exit(1)
  }
}

createAdmin()
