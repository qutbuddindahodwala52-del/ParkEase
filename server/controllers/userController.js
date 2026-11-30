
import User from '../models/User.js'
import Location from '../models/Location.js'
import Payment from '../models/Payment.js'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

// Validate assigned locations
const validateLocations = async (assignedLocations) => {
  if (!Array.isArray(assignedLocations)) {
    return false
  }

  const uniqueIds = [...new Set(assignedLocations.map(id => id.toString()))]

  if (
    uniqueIds.some(id => !mongoose.Types.ObjectId.isValid(id))
  ) {
    return false
  }

  const locations = await Location.find({
    _id: { $in: uniqueIds }
  }).select('_id')

  return locations.length === uniqueIds.length
}

// Check whether another admin exists
const hasOtherAdmin = async (userId) => {
  return User.exists({
    role: 'admin',
    _id: { $ne: userId }
  })
}

// Get All Users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('assignedLocations', 'name city')
      .sort({ createdAt: -1 })

    res.status(200).json(users)
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

// Create User
export const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      assignedLocations = []
    } = req.body

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !role
    ) {
      return res.status(400).json({
        message: 'Please provide all required fields'
      })
    }

    if (!['admin', 'manager', 'staff'].includes(role)) {
      return res.status(400).json({
        message: 'Invalid user role'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters'
      })
    }

    const cleanEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: cleanEmail
    })

    if (existingUser) {
      return res.status(400).json({
        message: 'Email already registered'
      })
    }

    const validLocations = await validateLocations(
      assignedLocations
    )

    if (!validLocations) {
      return res.status(400).json({
        message: 'One or more assigned locations are invalid'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role,
      assignedLocations
    })

    res.status(201).json({
      message: 'User created successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        assignedLocations: user.assignedLocations
      }
    })
  } catch (error) {
    res.status(error.code === 11000 ? 400 : 500).json({
      message: error.code === 11000
        ? 'Email already registered'
        : error.message
    })
  }
}

// Update User
export const updateUser = async (req, res) => {
  try {
    const { name, email, role, assignedLocations } = req.body

    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    if (
      role !== undefined &&
      !['admin', 'manager', 'staff'].includes(role)
    ) {
      return res.status(400).json({
        message: 'Invalid user role'
      })
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: 'Name cannot be empty'
        })
      }

      user.name = name.trim()
    }

    if (email !== undefined) {
      if (!email.trim()) {
        return res.status(400).json({
          message: 'Email cannot be empty'
        })
      }

      const cleanEmail = email.trim().toLowerCase()

      const duplicateUser = await User.findOne({
        email: cleanEmail,
        _id: { $ne: user._id }
      })

      if (duplicateUser) {
        return res.status(400).json({
          message: 'Email already registered'
        })
      }

      user.email = cleanEmail
    }

    // Protect the last admin account
    if (user.role === 'admin' && role && role !== 'admin') {
      const anotherAdmin = await hasOtherAdmin(user._id)

      if (!anotherAdmin) {
        return res.status(400).json({
          message: 'You cannot remove the last admin account'
        })
      }
    }

    if (role !== undefined) {
      user.role = role
    }

    if (assignedLocations !== undefined) {
      const validLocations = await validateLocations(
        assignedLocations
      )

      if (!validLocations) {
        return res.status(400).json({
          message: 'One or more assigned locations are invalid'
        })
      }

      user.assignedLocations = assignedLocations
    }

    await user.save()

    res.status(200).json({
      message: 'User updated successfully',
      user: await User.findById(user._id)
        .select('-password')
        .populate('assignedLocations', 'name city')
    })
  } catch (error) {
    res.status(error.code === 11000 ? 400 : 500).json({
      message: error.code === 11000
        ? 'Email already registered'
        : error.message
    })
  }
}

// Delete User
export const deleteUser = async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        message: 'You cannot delete your own account'
      })
    }

    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    // Protect the last admin account
    if (user.role === 'admin') {
      const anotherAdmin = await hasOtherAdmin(user._id)

      if (!anotherAdmin) {
        return res.status(400).json({
          message: 'You cannot delete the last admin account'
        })
      }
    }

    // Preserve payment history
    const hasPayments = await Payment.exists({
      user: user._id
    })

    if (hasPayments) {
      return res.status(400).json({
        message: 'This user has payment history and cannot be deleted'
      })
    }

    await user.deleteOne()

    res.status(200).json({
      message: 'User deleted successfully'
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
