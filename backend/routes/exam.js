import { Router } from 'express'
import { submitExam, getMyResults, getResultById, createTest, getTests, checkAttempt, exportReport } from '../controllers/examController.js'
import { authenticate, adminOnly } from '../middleware/auth.js'

const router = Router()

router.post('/submit',     authenticate, submitExam)
router.get('/my-results',  authenticate, getMyResults)
router.get('/result/:id',  authenticate, getResultById)

// New routes
router.get('/list',        authenticate, getTests)
router.get('/check-attempt', authenticate, checkAttempt)
router.post('/create',      authenticate, adminOnly, createTest)
router.get('/export',       authenticate, adminOnly, exportReport)

export default router
