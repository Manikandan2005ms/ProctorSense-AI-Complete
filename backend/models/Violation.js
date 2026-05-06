import mongoose from 'mongoose'

const violationSchema = new mongoose.Schema({
  studentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId:   { type: String, required: true },
  eventType:   { type: String, required: true, enum: [
    'tab_switch', 'blur', 'fullscreen_exit', 'copy_paste',
    'right_click', 'suspicious_app', 'cheating_app', 'personal_app'
  ]},
  appDetected: { type: String, default: '' },
  category:    { type: String, enum: ['personal', 'suspicious', 'cheating'], default: 'suspicious' },
  duration:    { type: Number, default: 0 },        // seconds away
  riskScore:   { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  riskPoints:  { type: Number, default: 0 },
  explanation: { type: String, default: '' },
  image:       { type: String, default: '' },       // blurred screenshot path
  blurred:     { type: Boolean, default: false },
  timestamp:   { type: Date, default: Date.now },
}, { timestamps: true })

violationSchema.index({ studentId: 1, timestamp: -1 })
violationSchema.index({ sessionId: 1 })

export default mongoose.model('Violation', violationSchema)
