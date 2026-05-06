import Question    from '../models/Question.js'
import TestResult  from '../models/TestResult.js'
import Violation   from '../models/Violation.js'
import Test        from '../models/Test.js'

const gradeFromPercent = (p) => {
  if (p >= 90) return 'A+'
  if (p >= 80) return 'A'
  if (p >= 70) return 'B+'
  if (p >= 60) return 'B'
  if (p >= 50) return 'C'
  if (p >= 40) return 'D'
  return 'F'
}

export const checkAttempt = async (req, res) => {
  try {
    const { testId } = req.query
    const existing = await TestResult.findOne({ studentId: req.user._id, testId })
    res.json({ success: true, hasAttempted: !!existing })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const getTests = async (req, res) => {
  try {
    const tests = await Test.find({ isActive: true })
    res.json({ success: true, tests })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const submitExam = async (req, res) => {
  try {
    const { testId = 'trial', sessionId, timeTaken, answers: submittedAnswers } = req.body
    if (!sessionId) return res.status(400).json({ success: false, message: 'sessionId required' })

    const questions = await Question.find({ testId }).sort({ order: 1 })
    if (!questions.length) return res.status(404).json({ success: false, message: 'No questions found' })

    let correct = 0, wrong = 0, unattempted = 0
    const gradedAnswers = questions.map((q) => {
      const sub = submittedAnswers?.find(a => a.questionId === q._id.toString())
      if (!sub || sub.selected === -1) { unattempted++; return { questionId: q._id, selected: -1, correct: false } }
      const isCorrect = sub.selected === q.answer
      isCorrect ? correct++ : wrong++
      return { questionId: q._id, selected: sub.selected, correct: isCorrect }
    })

    const score      = correct * 1   // 1 mark per question
    const totalMarks = questions.length
    const percentage = Math.round((score / totalMarks) * 100)
    const grade      = gradeFromPercent(percentage)

    // Count violations for this session
    const violations = await Violation.countDocuments({ sessionId })
    const highViol   = await Violation.countDocuments({ sessionId, riskScore: 'high' })
    const riskLevel  = highViol >= 3 ? 'high' : violations >= 3 ? 'medium' : 'low'

    const result = await TestResult.create({
      studentId:   req.user._id,
      testId,
      testName:    'AI Proctoring Trial Test',
      score, totalMarks, correct, wrong, unattempted,
      timeTaken:   timeTaken || 0,
      percentage, grade,
      answers:     gradedAnswers,
      violations, riskLevel, sessionId,
    })

    res.status(201).json({ success: true, result })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const getMyResults = async (req, res) => {
  try {
    const results = await TestResult.find({ studentId: req.user._id }).sort({ submittedAt: -1 })
    res.json({ success: true, results })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const getResultById = async (req, res) => {
  try {
    const result = await TestResult.findById(req.params.id).populate('answers.questionId', 'text options answer')
    if (!result) return res.status(404).json({ success: false, message: 'Result not found' })
    // Only owner or admin
    if (result.studentId.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Access denied' })
    res.json({ success: true, result })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const createTest = async (req, res) => {
  try {
    const { title, description, testId, duration, questions, settings } = req.body
    
    // Create Test metadata
    const test = await Test.create({
      title, description, testId, duration, settings,
      createdBy: req.user._id
    })

    // Create Questions
    if (questions && questions.length) {
      const formattedQuestions = questions.map((q, i) => ({
        ...q, testId, order: i
      }))
      await Question.insertMany(formattedQuestions)
    }

    res.status(201).json({ success: true, test })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const exportReport = async (req, res) => {
  try {
    const { testId } = req.query
    const results = await TestResult.find({ testId })
      .populate('studentId', 'name email')
      .sort({ score: -1 })

    if (!results.length) return res.status(404).json({ success: false, message: 'No results found' })

    // Generate CSV
    let csv = 'Student Name,Email,Score,Total Marks,Percentage,Grade,Time Taken (s),Violations,Risk Level,Submitted At\n'
    results.forEach(r => {
      csv += `"${r.studentId.name}","${r.studentId.email}",${r.score},${r.totalMarks},${r.percentage}%,"${r.grade}",${r.timeTaken},${r.violations},"${r.riskLevel}","${r.submittedAt.toISOString()}"\n`
    })

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename=report_${testId}.csv`)
    res.status(200).send(csv)
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
