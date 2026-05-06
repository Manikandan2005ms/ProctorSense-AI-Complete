import { Router } from 'express'
import { logViolation, getMyViolations, getAllViolations } from '../controllers/violationController.js'
import { authenticate, adminOnly } from '../middleware/auth.js'
import { uploadScreenshot } from '../middleware/upload.js'

const router = Router()

router.post('/',    authenticate, uploadScreenshot, logViolation)
router.get('/my',   authenticate, getMyViolations)
router.get('/all',  authenticate, adminOnly, getAllViolations)

export default router
