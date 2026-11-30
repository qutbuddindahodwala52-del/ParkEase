
import express from 'express'

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser
} from '../controllers/userController.js'

import protect from '../middleware/authMiddleware.js'
import authorize from '../middleware/roleMiddleware.js'

const router = express.Router()

// All routes require login
router.use(protect)

// Only admin can manage users
router.get('/', authorize('admin'), getUsers)

router.post('/', authorize('admin'), createUser)

router.put('/:id', authorize('admin'), updateUser)

router.delete('/:id', authorize('admin'), deleteUser)

export default router
