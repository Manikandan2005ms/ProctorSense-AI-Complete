import fs from 'fs'

export const generateQuestions = async (req, res) => {
  try {
    const { type, syllabus } = req.body
    
    // In a real app, you would use pdf-parse or send the PDF to an AI engine
    // Here we simulate AI generation
    
    let sourceText = syllabus || "Sample syllabus content"
    
    if (req.file) {
      // Simulate PDF parsing
      sourceText = `Content from PDF: ${req.file.originalname}`
      // Remove temp file
      fs.unlinkSync(req.file.path)
    }

    // Mock AI response
    const mockQuestions = [
      {
        text: `What is a key concept in ${sourceText.substring(0, 20)}...?`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        answer: 0,
        subject: "AI Generated"
      },
      {
        text: `Which of these relates to the provided ${type}?`,
        options: ["Fact 1", "Fact 2", "Fact 3", "Fact 4"],
        answer: 1,
        subject: "AI Generated"
      }
    ]

    res.json({ success: true, questions: mockQuestions })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
