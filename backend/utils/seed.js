import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from '../models/User.js'
import Question from '../models/Question.js'

dotenv.config()

const questions = [
  {
    order: 1, testId: 'trial', subject: 'Computer Basics',
    text: 'What does CPU stand for?',
    options: ['Central Processing Unit', 'Central Program Utility', 'Computer Processing Unit', 'Central Parallel Unit'],
    answer: 0,
  },
  {
    order: 2, testId: 'trial', subject: 'Computer Basics',
    text: 'Which of the following is NOT a programming language?',
    options: ['Python', 'Java', 'HTML', 'Kotlin'],
    answer: 2,
  },
  {
    order: 3, testId: 'trial', subject: 'Basic Aptitude',
    text: 'What is 5 + 7?',
    options: ['10', '11', '12', '13'],
    answer: 2,
  },
  {
    order: 4, testId: 'trial', subject: 'Computer Basics',
    text: 'HTML is primarily used for?',
    options: ['Styling web pages', 'Database management', 'Structuring web content', 'Server-side scripting'],
    answer: 2,
  },
  {
    order: 5, testId: 'trial', subject: 'Computer Basics',
    text: 'What is the binary representation of decimal 2?',
    options: ['0001', '0010', '0011', '0100'],
    answer: 1,
  },
  {
    order: 6, testId: 'trial', subject: 'Computer Basics',
    text: 'Which of the following is a Database Management System?',
    options: ['React', 'MongoDB', 'Node.js', 'Tailwind'],
    answer: 1,
  },
  {
    order: 7, testId: 'trial', subject: 'Computer Basics',
    text: 'What is the keyboard shortcut to copy selected text?',
    options: ['Ctrl + X', 'Ctrl + V', 'Ctrl + C', 'Ctrl + Z'],
    answer: 2,
  },
  {
    order: 8, testId: 'trial', subject: 'General Knowledge',
    text: 'Which is the largest planet in our Solar System?',
    options: ['Earth', 'Saturn', 'Neptune', 'Jupiter'],
    answer: 3,
  },
  {
    order: 9, testId: 'trial', subject: 'Basic Aptitude',
    text: 'What is 10 ÷ 2?',
    options: ['2', '4', '5', '6'],
    answer: 2,
  },
  {
    order: 10, testId: 'trial', subject: 'Computer Basics',
    text: 'What does JS stand for in web development?',
    options: ['Java Script', 'Just Script', 'JavaScript', 'Joint Script'],
    answer: 2,
  },
]

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    // Admin user
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@proctorsense.ai'
    const existing   = await User.findOne({ email: adminEmail })
    if (!existing) {
      await User.create({
        name: 'Admin', email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'Admin@123',
        role: 'admin',
      })
      console.log('✅ Admin user created')
    } else {
      console.log('ℹ️  Admin already exists')
    }

    // Demo student
    const stuEmail = 'student@test.com'
    const stuExists = await User.findOne({ email: stuEmail })
    if (!stuExists) {
      await User.create({ name: 'Demo Student', email: stuEmail, password: 'Student@123', role: 'student' })
      console.log('✅ Demo student created')
    }

    // Questions
    await Question.deleteMany({ testId: 'trial' })
    await Question.insertMany(questions)
    console.log('✅ 10 trial test questions seeded')

    console.log('\n🎉 Seed complete!')
    console.log('   Admin:   admin@proctorsense.ai / Admin@123')
    console.log('   Student: student@test.com / Student@123')
    process.exit(0)
  } catch (err) {
    console.error('❌ Seed failed:', err.message)
    process.exit(1)
  }
}

seed()
