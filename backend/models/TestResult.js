import mongoose from 'mongoose'

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  selected:   { type: Number, default: -1 },
  correct:    { type: Boolean, default: false },
}, { _id: false })

const testResultSchema = new mongoose.Schema({
  studentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  testId:      { type: String, required: true, default: 'trial' },
  testName:    { type: String, required: true },
  score:       { type: Number, default: 0 },
  totalMarks:  { type: Number, default: 0 },
  correct:     { type: Number, default: 0 },
  wrong:       { type: Number, default: 0 },
  unattempted: { type: Number, default: 0 },
  timeTaken:   { type: Number, default: 0 },   // seconds
  percentage:  { type: Number, default: 0 },
  grade:       { type: String, default: 'F' },
  answers:     [answerSchema],
  violations:  { type: Number, default: 0 },
  riskLevel:   { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  sessionId:   { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
}, { timestamps: true })

testResultSchema.index({ studentId: 1, submittedAt: -1 })

export default mongoose.model('TestResult', testResultSchema)
