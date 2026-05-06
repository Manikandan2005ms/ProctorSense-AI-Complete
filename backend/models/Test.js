import mongoose from 'mongoose'

const testSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String },
  testId:      { type: String, required: true, unique: true },
  duration:    { type: Number, default: 600 }, // seconds
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive:    { type: Boolean, default: true },
  settings: {
    oneTimeAccess: { type: Boolean, default: true },
    proctoring:    { type: Boolean, default: true },
  }
}, { timestamps: true })

export default mongoose.model('Test', testSchema)
