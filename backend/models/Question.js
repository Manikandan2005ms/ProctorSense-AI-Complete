import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema({
  testId:    { type: String, default: 'trial' },
  text:      { type: String, required: true },
  options:   { type: [String], required: true, validate: v => v.length === 4 },
  answer:    { type: Number, required: true, min: 0, max: 3 }, // 0-indexed
  subject:   { type: String, default: 'General' },
  marks:     { type: Number, default: 1 },
  order:     { type: Number, default: 0 },
}, { timestamps: true })

export default mongoose.model('Question', questionSchema)
