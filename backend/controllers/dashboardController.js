import User       from '../models/User.js'
import Violation  from '../models/Violation.js'
import TestResult from '../models/TestResult.js'

export const getStats = async (req, res) => {
  try {
    const [totalStudents, totalViolations, totalResults] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Violation.countDocuments(),
      TestResult.countDocuments(),
    ])

    const riskBreakdown = await Violation.aggregate([
      { $group: { _id: '$riskScore', count: { $sum: 1 } } }
    ])

    const avgScore = await TestResult.aggregate([
      { $group: { _id: null, avg: { $avg: '$percentage' } } }
    ])

    const violationsByType = await Violation.aggregate([
      { $group: { _id: '$eventType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])

    // Last 7 days violation trend
    const sevenDays = await Violation.aggregate([
      { $match: { timestamp: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ])

    res.json({
      success: true,
      stats: {
        totalStudents, totalViolations, totalResults,
        avgScore: Math.round(avgScore[0]?.avg || 0),
        riskBreakdown,
        violationsByType,
        sevenDays,
      }
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const getStudentDetails = async (req, res) => {
  try {
    const { id } = req.params
    const [user, violations, results] = await Promise.all([
      User.findById(id).select('-password'),
      Violation.find({ studentId: id }).sort({ timestamp: -1 }),
      TestResult.find({ studentId: id }).sort({ submittedAt: -1 }),
    ])
    if (!user) return res.status(404).json({ success: false, message: 'Student not found' })
    res.json({ success: true, user, violations, results })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const getAllResults = async (req, res) => {
  try {
    const results = await TestResult.find()
      .populate('studentId', 'name email')
      .sort({ submittedAt: -1 })
      .limit(100)
    res.json({ success: true, results })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
