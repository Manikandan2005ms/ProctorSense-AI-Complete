import Violation from '../models/Violation.js'
import path from 'path'

// Risk calculation
const calcRisk = (violations) => {
  const points = violations.reduce((sum, v) => {
    const catPts = { personal: 1, suspicious: 3, cheating: 5 }
    return sum + (catPts[v.category] || 1) + Math.min(v.duration || 0, 30) * 0.1
  }, 0)
  if (points >= 15) return 'high'
  if (points >= 5)  return 'medium'
  return 'low'
}

const buildExplanation = (eventType, appDetected, duration) => {
  const app = appDetected ? ` "${appDetected}"` : ''
  const dur = duration ? ` for ${duration} second(s)` : ''
  const map = {
    tab_switch:       `Student switched to another tab${app}${dur}.`,
    blur:             `Browser window lost focus${dur}.`,
    fullscreen_exit:  `Student exited fullscreen mode${dur}.`,
    copy_paste:       `Copy/Paste action detected.`,
    right_click:      `Right-click menu triggered.`,
    suspicious_app:   `Suspicious application${app} detected${dur}.`,
    cheating_app:     `Potential cheating tool${app} accessed${dur}!`,
    personal_app:     `Personal application${app} detected${dur}.`,
  }
  return map[eventType] || `Unknown event detected${dur}.`
}

export const logViolation = async (req, res) => {
  try {
    const { sessionId, eventType, appDetected = '', category = 'suspicious', duration = 0 } = req.body
    if (!sessionId || !eventType)
      return res.status(400).json({ success: false, message: 'sessionId and eventType required' })

    // Determine riskPoints
    const catPts = { personal: 1, suspicious: 3, cheating: 5 }
    const riskPoints = (catPts[category] || 1) + Math.min(duration, 30) * 0.1

    // Get existing session violations to recalculate overall risk
    const existingViolations = await Violation.find({ sessionId })
    const allViolations = [...existingViolations, { category, duration }]
    const riskScore = calcRisk(allViolations)

    const imagePath = req.file ? `/uploads/screenshots/${req.file.filename}` : ''

    const violation = await Violation.create({
      studentId:   req.user._id,
      sessionId, eventType, appDetected, category,
      duration, riskScore, riskPoints,
      explanation: buildExplanation(eventType, appDetected, duration),
      image:       imagePath,
      blurred:     !!imagePath,
    })

    res.status(201).json({ success: true, violation, riskScore })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const getMyViolations = async (req, res) => {
  try {
    const { sessionId } = req.query
    const filter = { studentId: req.user._id }
    if (sessionId) filter.sessionId = sessionId
    const violations = await Violation.find(filter).sort({ timestamp: -1 })
    res.json({ success: true, violations })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

export const getAllViolations = async (req, res) => {
  try {
    const { studentId, riskScore, limit = 50 } = req.query
    const filter = {}
    if (studentId)  filter.studentId = studentId
    if (riskScore)  filter.riskScore = riskScore
    const violations = await Violation.find(filter)
      .populate('studentId', 'name email')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
    res.json({ success: true, violations })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
