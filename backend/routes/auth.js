import { Router } from 'express'
import { register, login, getMe, getAllStudents } from '../controllers/authController.js'
import { authenticate, adminOnly } from '../middleware/auth.js'

const router = Router()

router.post('/register', register)
router.post('/login',    login)
router.get('/me',        authenticate, getMe)
router.get('/students',  authenticate, adminOnly, getAllStudents)

export default router
