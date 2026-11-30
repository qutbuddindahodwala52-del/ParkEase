
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Check authentication
    if (!req.user) {
      return res.status(401).json({
        message: 'Please login first'
      })
    }

    // Check valid user role
    const validRoles = ['admin', 'manager', 'staff']

    if (!validRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Invalid user role'
      })
    }

    // Check allowed roles configuration
    if (
      allowedRoles.length === 0 ||
      !allowedRoles.every(role => validRoles.includes(role))
    ) {
      return res.status(403).json({
        message: 'Invalid permission configuration'
      })
    }

    // Check user permission
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You do not have permission to access this resource'
      })
    }

    next()
  }
}

export default authorize
