import { Router } from 'express'
import { getStats, getStudentDetails, getAllResults } from '../controllers/dashboardController.js'
import { authenticate, adminOnly } from '../middleware/auth.js'

const router = Router()

router.get('/stats',           authenticate, adminOnly, getStats)
router.get('/student/:id',     authenticate, adminOnly, getStudentDetails)
router.get('/results',         authenticate, adminOnly, getAllResults)

export default router
