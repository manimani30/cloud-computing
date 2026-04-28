const mongoose = require('mongoose')

const quizAttemptSchema = new mongoose.Schema({
  username: { type: String, required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  correctAnswers: { type: Number, required: true },
  wrongAnswers: { type: Number, required: true },
  averageTimePerQuestion: { type: Number, default: 0 },
  xpEarned: { type: Number, default: 0 },
  badges: [{ type: String }],
  weakTopics: [{ type: String }],
  date: { type: Date, default: Date.now },
})

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema)
