
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    // Check authorization header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Not authorized. Please login.'
      })
    }

    // Extract token
    const token = authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        message: 'Access token is missing'
      })
    }

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: 'Authentication service is not configured'
      })
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ['HS256']
      }
    )

    if (!decoded.id) {
      return res.status(401).json({
        message: 'Invalid authentication token'
      })
    }

    // Find user
    const user = await User.findById(decoded.id)
      .select('-password')

    if (!user) {
      return res.status(401).json({
        message: 'User account no longer exists'
      })
    }

    // Attach user to request
    req.user = user

    next()
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token'
    })
  }
}

export default protect
