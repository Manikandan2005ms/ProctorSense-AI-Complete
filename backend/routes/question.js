import { Router } from 'express'
import { getQuestions, getQuestionsWithAnswers } from '../controllers/questionController.js'
import { authenticate, adminOnly } from '../middleware/auth.js'

const router = Router()

router.get('/',         authenticate, getQuestions)
router.get('/answers',  authenticate, adminOnly, getQuestionsWithAnswers)

export default router
