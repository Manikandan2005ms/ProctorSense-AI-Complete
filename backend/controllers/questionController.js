import Question from '../models/Question.js'

export const getQuestions = async (req, res) => {
  try {
    const { testId = 'trial' } = req.query
    const questions = await Question.find({ testId }).sort({ order: 1 }).select('-answer')
    res.json({ success: true, questions })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

// Admin only – returns with answers
export const getQuestionsWithAnswers = async (req, res) => {
  try {
    const { testId = 'trial' } = req.query
    const questions = await Question.find({ testId }).sort({ order: 1 })
    res.json({ success: true, questions })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
