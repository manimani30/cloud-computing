const sampleQuestions = require('./sampleQuestions')

function normalizeWord(word) {
  return word.replace(/[^a-zA-Z]/g, '').toLowerCase()
}

function buildDistractors(text, correctAnswer) {
  const allWords = text
    .split(/\s+/)
    .map((word) => normalizeWord(word))
    .filter((word) => word.length > 4 && word !== normalizeWord(correctAnswer))

  const uniqueWords = [...new Set(allWords)]
  const distractors = []

  while (distractors.length < 3 && uniqueWords.length > 0) {
    const randomIndex = Math.floor(Math.random() * uniqueWords.length)
    const [word] = uniqueWords.splice(randomIndex, 1)
    distractors.push(word.charAt(0).toUpperCase() + word.slice(1))
  }

  while (distractors.length < 3) {
    distractors.push(`Option ${distractors.length + 2}`)
  }

  return distractors
}

function generateQuestionsFromText(text) {
  if (!text || text.trim().length < 20) {
    return sampleQuestions
  }

  const sentences = text
    .split(/[.!?]/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.split(/\s+/).length > 6)
    .slice(0, 10)

  if (!sentences.length) {
    return sampleQuestions
  }

  const questions = sentences.map((sentence, index) => {
    const words = sentence.split(/\s+/).filter(Boolean)
    const answerWord = words.find((word) => normalizeWord(word).length > 4) || words[0] || 'Concept'
    const cleanAnswer = answerWord.replace(/[^a-zA-Z0-9]/g, '')
    const distractors = buildDistractors(text, cleanAnswer)
    const options = [cleanAnswer, ...distractors].sort(() => Math.random() - 0.5)
    const cleanedWords = words
      .map((word) => normalizeWord(word))
      .filter((word) => word.length > 4)
      .slice(0, 3)

    let difficulty = 'Easy'
    if (sentence.length > 100) difficulty = 'Hard'
    else if (sentence.length > 60) difficulty = 'Medium'

    return {
      question: `Which term best completes this statement: "${sentence.replace(answerWord, '____')}"?`,
      options,
      correctAnswer: cleanAnswer,
      topic: cleanedWords[0] || `Topic ${index + 1}`,
      difficulty,
      keywords: cleanedWords,
    }
  })

  return questions.slice(0, 10)
}

function extractKeywords(text) {
  const words = text
    .split(/\s+/)
    .map((word) => normalizeWord(word))
    .filter((word) => word.length > 5)

  const countMap = {}
  words.forEach((word) => {
    countMap[word] = (countMap[word] || 0) + 1
  })

  return Object.entries(countMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([word]) => word)
}

module.exports = {
  generateQuestionsFromText,
  extractKeywords,
}
