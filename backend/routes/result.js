import { Router } from 'express'
import { getMyResults, getResultById } from '../controllers/examController.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/',     authenticate, getMyResults)
router.get('/:id',  authenticate, getResultById)

export default router
