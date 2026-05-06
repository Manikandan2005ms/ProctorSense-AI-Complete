import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' })

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id).select('-password')
    if (!user || !user.isActive) return res.status(401).json({ success: false, message: 'Invalid token' })

    req.user = user
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Token expired or invalid' })
  }
}

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Admin access required' })
  next()
}

export const studentOnly = (req, res, next) => {
  if (req.user?.role !== 'student')
    return res.status(403).json({ success: false, message: 'Student access required' })
  next()
}
