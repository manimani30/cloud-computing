import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const QUESTION_TIME = 10

function QuizPage() {
  const navigate = useNavigate()
  const questions = useMemo(() => {
    const stored = sessionStorage.getItem('questions')
    return stored ? JSON.parse(stored) : []
  }, [])

  const [currentIndex, setCurrentIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME)
  const [score, setScore] = useState(0)
  const scoreRef = useRef(0)
  const [selectedOption, setSelectedOption] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [xp, setXp] = useState(0)
  const [streak, setStreak] = useState(0)
  const [skipUsed, setSkipUsed] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [fastAnswers, setFastAnswers] = useState(0)
  const [weakTopics, setWeakTopics] = useState({})
  const [answerLog, setAnswerLog] = useState([])
  const xpRef = useRef(0)
  const fastAnswersRef = useRef(0)
  const answerLogRef = useRef([])
  const weakTopicsRef = useRef({})

  const playSound = (type) => {
    // Feature: simple sound effects without external audio files.
    const context = new (window.AudioContext || window.webkitAudioContext)()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = type === 'correct' ? 880 : 220
    gain.gain.value = 0.1
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.12)
  }

  useEffect(() => {
    if (!questions.length) {
      navigate('/')
    }
  }, [questions, navigate])

  useEffect(() => {
    if (!questions.length || showResult) return undefined

    if (timeLeft === 0) {
      handleNextQuestion({ markWrong: true, selectedAnswer: 'Timed Out' })
      return undefined
    }

    const timerId = setTimeout(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearTimeout(timerId)
  }, [timeLeft, questions.length, showResult])

  const handleAnswer = (option) => {
    if (showResult) return
    const question = questions[currentIndex]
    const timeSpent = QUESTION_TIME - timeLeft
    const isCorrect = option === question.correctAnswer

    setSelectedOption(option)
    setShowResult(true)
    if (isCorrect) {
      const nextScore = scoreRef.current + 1
      scoreRef.current = nextScore
      setScore(nextScore)
      setCorrectCount((prev) => prev + 1)
      setStreak((prev) => {
        const next = prev + 1
        const streakBonus = next > 1 ? 5 : 0
        const earned = 10 + streakBonus
        xpRef.current += earned
        setXp(xpRef.current)
        return next
      })
      if (timeSpent <= 5) {
        fastAnswersRef.current += 1
        setFastAnswers((prev) => prev + 1)
      }
      playSound('correct')
    } else {
      setWrongCount((prev) => prev + 1)
      setStreak(0)
      setWeakTopics((prev) => {
        const topic = question.topic || 'general'
        weakTopicsRef.current = { ...prev, [topic]: (prev[topic] || 0) + 1 }
        return { ...prev, [topic]: (prev[topic] || 0) + 1 }
      })
      playSound('wrong')
    }

    const logItem = {
      question: question.question,
      selectedAnswer: option,
      correctAnswer: question.correctAnswer,
      isCorrect,
      timeSpent,
      topic: question.topic || 'general',
    }
    answerLogRef.current = [...answerLogRef.current, logItem]
    setAnswerLog(answerLogRef.current)
  }

  const handleNextQuestion = (meta = { markWrong: false, selectedAnswer: 'Not Answered' }) => {
    if (meta.markWrong && !showResult) {
      const question = questions[currentIndex]
      setWrongCount((prev) => prev + 1)
      const topic = question.topic || 'general'
      weakTopicsRef.current = {
        ...weakTopicsRef.current,
        [topic]: (weakTopicsRef.current[topic] || 0) + 1,
      }
      setWeakTopics(weakTopicsRef.current)
      answerLogRef.current = [
        ...answerLogRef.current,
        {
          question: question.question,
          selectedAnswer: meta.selectedAnswer,
          correctAnswer: question.correctAnswer,
          isCorrect: false,
          timeSpent: QUESTION_TIME,
          topic,
        },
      ]
      setAnswerLog(answerLogRef.current)
    }

    setSelectedOption('')
    setShowResult(false)
    if (currentIndex + 1 >= questions.length) {
      const totalQuestions = questions.length
      const averageTimePerQuestion = answerLogRef.current.length
        ? answerLogRef.current.reduce((sum, item) => sum + item.timeSpent, 0) / answerLogRef.current.length
        : QUESTION_TIME
      const accuracy = totalQuestions ? (scoreRef.current / totalQuestions) * 100 : 0
      const badges = []
      if (fastAnswersRef.current > 0) badges.push('Fast Thinker')
      if (accuracy === 100) badges.push('Perfect Score')

      const report = {
        score: scoreRef.current,
        xp: xpRef.current,
        totalQuestions,
        correctAnswers: scoreRef.current,
        wrongAnswers: Math.max(totalQuestions - scoreRef.current, 0),
        averageTimePerQuestion: Number(averageTimePerQuestion.toFixed(2)),
        badges,
        weakTopics: Object.keys(weakTopicsRef.current).filter((topic) => weakTopicsRef.current[topic] > 0),
        answers: answerLogRef.current,
      }

      sessionStorage.setItem('score', String(scoreRef.current))
      sessionStorage.setItem('quizReport', JSON.stringify(report))
      navigate('/result')
      return
    }
    setCurrentIndex((prev) => prev + 1)
    setTimeLeft(QUESTION_TIME)
  }

  if (!questions.length) return null

  const currentQuestion = questions[currentIndex]
  const progressPercent = ((currentIndex + 1) / questions.length) * 100
  const timerPercent = (timeLeft / QUESTION_TIME) * 100

  return (
    <div className="page">
      <h1 className="title">Quiz</h1>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>
      <p className="muted-text">
        Question {currentIndex + 1} / {questions.length}
      </p>
      <div className="timer-bar">
        <div className="timer-fill" style={{ width: `${timerPercent}%` }} />
      </div>
      <p className="timer">Time left: {timeLeft}s</p>
      <p className="muted-text">XP: {xp} | Streak: {streak}</p>
      <p>
        Difficulty: <span className="difficulty-badge">{currentQuestion.difficulty || 'Easy'}</span>
      </p>
      <div className="question-box">
        <h3>{currentQuestion.question}</h3>
        {currentQuestion.options.map((option) => {
          let className = 'button option-button'
          if (showResult && option === currentQuestion.correctAnswer) className += ' correct'
          if (showResult && option === selectedOption && option !== currentQuestion.correctAnswer) {
            className += ' incorrect'
          }
          return (
            <button
              key={option}
              className={className}
              type="button"
              onClick={() => handleAnswer(option)}
              disabled={showResult}
              title="Click to select this answer"
            >
              {option}
            </button>
          )
        })}
      </div>
      <button
        className="button"
        type="button"
        disabled={skipUsed || showResult}
        onClick={() => {
          setSkipUsed(true)
          handleNextQuestion({ markWrong: true, selectedAnswer: 'Skipped' })
        }}
      >
        Skip Question (once)
      </button>
      <button className="button secondary" type="button" onClick={handleNextQuestion}>
        {currentIndex + 1 === questions.length ? 'Finish Quiz' : 'Next Question'}
      </button>
      <p className="muted-text">Correct: {correctCount} | Wrong: {wrongCount} | Score: {score}</p>
    </div>
  )
}

export default QuizPage
