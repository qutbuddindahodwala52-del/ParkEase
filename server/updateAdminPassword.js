import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User from './models/User.js'

dotenv.config()

const checkAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    console.log('Database:', mongoose.connection.name)
    console.log('Collection:', User.collection.name)

    const users = await User.find({})
      .select('email role')
      .lean()

    console.log('Users found:', users.length)
    console.log('Users:', users)

  } catch (error) {
    console.log(error.message)
  } finally {
    await mongoose.disconnect()
  }
}

checkAdmin()