import { Router } from 'express'
import { generateQuestions } from '../controllers/adminController.js'
import { authenticate, adminOnly } from '../middleware/auth.js'
import multer from 'multer'

const router = Router()
const upload = multer({ dest: 'uploads/temp/' })

router.post('/generate-questions', authenticate, adminOnly, upload.single('pdf'), generateQuestions)

export default router
