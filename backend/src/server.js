const express = require('express')
const cors = require('cors')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const axios = require('axios')
const mongoose = require('mongoose')
const dotenv = require('dotenv')

const { generateQuestionsFromText, extractKeywords } = require('./quizGenerator')
const Score = require('./models/Score')
const QuizAttempt = require('./models/QuizAttempt')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:5001/extract-text'
const uploadFolder = path.join(__dirname, '..', 'uploads')

if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadFolder),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
})

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (!file.originalname.endsWith('.pptx')) {
      cb(new Error('Only .pptx files are allowed'))
      return
    }
    cb(null, true)
  },
})

app.use(cors())
app.use(express.json())

const inMemoryScores = []
const inMemoryAttempts = []

mongoose
  .connect(process.env.MONGODB_URI || '', { serverSelectionTimeoutMS: 2000 })
  .then(() => console.log('Connected to MongoDB'))
  .catch(() => console.log('MongoDB not connected. Using in-memory leaderboard fallback.'))

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.post('/upload', upload.single('pptFile'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'PPT file is required.' })
  }

  try {
    const pythonResponse = await axios.post(
      PYTHON_SERVICE_URL,
      { filePath: req.file.path },
      { timeout: 15000 },
    )
    return res.json({ text: pythonResponse.data.text || '' })
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to process PPT using Python service.',
      details: error.message,
    })
  }
})

app.post('/generate-quiz', (req, res) => {
  const { text } = req.body
  const questions = generateQuestionsFromText(text || '')
  const keywords = extractKeywords(text || '')
  res.json({ questions, keywords })
})

app.post('/submit-score', async (req, res) => {
  const {
    username,
    score,
    totalQuestions = 0,
    correctAnswers = 0,
    wrongAnswers = 0,
    averageTimePerQuestion = 0,
    xpEarned = 0,
    badges = [],
    weakTopics = [],
  } = req.body
  if (!username || typeof score !== 'number') {
    return res.status(400).json({ message: 'username and score are required.' })
  }

  const payload = { username, score, date: new Date() }
  const attemptPayload = {
    username,
    score,
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    averageTimePerQuestion,
    xpEarned,
    badges,
    weakTopics,
    date: new Date(),
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const saved = await Score.create(payload)
      await QuizAttempt.create(attemptPayload)
      return res.json({ message: 'Score saved.', score: saved })
    }

    inMemoryScores.push(payload)
    inMemoryAttempts.push(attemptPayload)
    return res.json({ message: 'Score saved in memory.', score: payload })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to save score.', details: error.message })
  }
})

function getAttemptsForUser(username) {
  return inMemoryAttempts.filter((attempt) => attempt.username === username)
}

function buildUserStats(attempts) {
  const totalQuizzes = attempts.length
  const highestScore = totalQuizzes ? Math.max(...attempts.map((item) => item.score)) : 0
  const totalCorrect = attempts.reduce((sum, item) => sum + (item.correctAnswers || 0), 0)
  const totalQuestions = attempts.reduce((sum, item) => sum + (item.totalQuestions || 0), 0)
  const accuracy = totalQuestions ? Number(((totalCorrect / totalQuestions) * 100).toFixed(2)) : 0
  const avgTimePerQuestion = totalQuestions
    ? Number(
      (
        attempts.reduce((sum, item) => sum + (item.averageTimePerQuestion || 0) * (item.totalQuestions || 0), 0) /
          totalQuestions
      ).toFixed(2),
    )
    : 0
  const totalXp = attempts.reduce((sum, item) => sum + (item.xpEarned || 0), 0)
  const allBadges = [...new Set(attempts.flatMap((item) => item.badges || []))]

  return {
    totalQuizzes,
    highestScore,
    accuracy,
    totalCorrect,
    totalWrong: totalQuestions - totalCorrect,
    avgTimePerQuestion,
    totalXp,
    level: totalXp >= 150 ? 'Expert' : totalXp >= 50 ? 'Intermediate' : 'Beginner',
    badges: allBadges,
  }
}

app.get('/user-stats/:username', async (req, res) => {
  const { username } = req.params
  try {
    if (mongoose.connection.readyState === 1) {
      const attempts = await QuizAttempt.find({ username }).sort({ date: 1 })
      return res.json({ stats: buildUserStats(attempts) })
    }
    return res.json({ stats: buildUserStats(getAttemptsForUser(username)) })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user stats.', details: error.message })
  }
})

app.get('/badges/:username', async (req, res) => {
  const { username } = req.params
  try {
    if (mongoose.connection.readyState === 1) {
      const attempts = await QuizAttempt.find({ username })
      return res.json({ badges: buildUserStats(attempts).badges })
    }
    return res.json({ badges: buildUserStats(getAttemptsForUser(username)).badges })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch badges.', details: error.message })
  }
})

app.get('/analytics/:username', async (req, res) => {
  const { username } = req.params
  try {
    const attempts =
      mongoose.connection.readyState === 1
        ? await QuizAttempt.find({ username }).sort({ date: 1 })
        : getAttemptsForUser(username).sort((a, b) => new Date(a.date) - new Date(b.date))

    const stats = buildUserStats(attempts)
    const scoreSeries = attempts.map((item) => ({
      date: new Date(item.date).toLocaleDateString(),
      score: item.score,
    }))
    const weakTopics = {}
    attempts.forEach((item) => {
      ;(item.weakTopics || []).forEach((topic) => {
        weakTopics[topic] = (weakTopics[topic] || 0) + 1
      })
    })

    return res.json({
      analytics: {
        ...stats,
        scoreSeries,
        weakTopics,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch analytics.', details: error.message })
  }
})

app.get('/leaderboard', async (_req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const scores = await Score.find().sort({ score: -1, date: -1 }).limit(10)
      return res.json({ scores })
    }

    const scores = [...inMemoryScores].sort((a, b) => b.score - a.score).slice(0, 10)
    return res.json({ scores })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch leaderboard.', details: error.message })
  }
})

app.use((error, _req, res, _next) => {
  res.status(400).json({ message: error.message || 'Unexpected error' })
})

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`)
})
