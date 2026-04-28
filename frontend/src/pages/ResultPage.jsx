import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import jsPDF from 'jspdf'

function ResultPage() {
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)
  const [stats, setStats] = useState(null)
  const [animatedScore, setAnimatedScore] = useState(0)
  const [toast, setToast] = useState('')
  const username = sessionStorage.getItem('username') || 'Anonymous'
  const score = Number(sessionStorage.getItem('score') || 0)
  const report = JSON.parse(sessionStorage.getItem('quizReport') || '{}')
  const badges = report.badges || []
  const level = report.xp >= 150 ? 'Expert' : report.xp >= 50 ? 'Intermediate' : 'Beginner'

  useEffect(() => {
    const save = async () => {
      try {
        await api.post('/submit-score', {
          username,
          score,
          totalQuestions: report.totalQuestions || 0,
          correctAnswers: report.correctAnswers || score,
          wrongAnswers: report.wrongAnswers || 0,
          averageTimePerQuestion: report.averageTimePerQuestion || 0,
          xpEarned: report.xp || 0,
          badges,
          weakTopics: report.weakTopics || [],
        })
        const userStatsResponse = await api.get(`/user-stats/${username}`)
        setStats(userStatsResponse.data.stats)
        setToast('Score Saved!')
        setTimeout(() => setToast(''), 2500)
      } catch (error) {
        console.error('Failed to save score:', error)
      } finally {
        setSaved(true)
      }
    }
    save()
  }, [badges, report, score, username])

  useEffect(() => {
    let current = 0
    const step = Math.max(1, Math.floor((score || 1) / 20))
    const timer = setInterval(() => {
      current += step
      if (current >= score) {
        setAnimatedScore(score)
        clearInterval(timer)
      } else {
        setAnimatedScore(current)
      }
    }, 35)
    return () => clearInterval(timer)
  }, [score])

  const handleDownloadReport = () => {
    // Feature: PDF report export for learner progress.
    const doc = new jsPDF()
    doc.setFontSize(14)
    doc.text(`Quiz Report - ${username}`, 15, 15)
    doc.setFontSize(11)
    doc.text(`Score: ${score}`, 15, 25)
    doc.text(`Level: ${level}`, 15, 32)
    doc.text(`XP: ${report.xp || 0}`, 15, 39)

    let y = 50
    ;(report.answers || []).forEach((item, index) => {
      doc.text(`${index + 1}. ${item.question.slice(0, 80)}`, 15, y)
      y += 7
      doc.text(`Your answer: ${item.selectedAnswer}`, 17, y)
      y += 7
      doc.text(`Correct answer: ${item.correctAnswer}`, 17, y)
      y += 10
      if (y > 270) {
        doc.addPage()
        y = 20
      }
    })
    doc.save(`${username}-quiz-report.pdf`)
  }

  return (
    <div className="page">
      <h1 className="title">Quiz Result</h1>
      <div className="score-circle">
        <span>{animatedScore}</span>
      </div>
      <p>{username}, your score is <strong>{score}</strong></p>
      <p>XP Earned: {report.xp || 0} | Level: {level}</p>
      <p>Accuracy: {report.totalQuestions ? ((score / report.totalQuestions) * 100).toFixed(2) : 0}%</p>
      <p>Correct / Wrong: {report.correctAnswers || 0} / {report.wrongAnswers || 0}</p>
      {report.weakTopics?.length ? <p>You need improvement in: {report.weakTopics.join(', ')}</p> : null}
      <p>Recommended practice: Reattempt quiz to improve weak topics.</p>
      <p>{saved ? 'Score submitted.' : 'Submitting score...'}</p>
      {saved && badges.length > 0 ? (
        <div className="badge-popup">
          <strong>Badge Unlocked!</strong>
          <p>{badges.join(', ')}</p>
        </div>
      ) : null}
      {saved && stats?.totalQuizzes >= 5 ? (
        <div className="badge-popup">
          <strong>Badge Unlocked!</strong>
          <p>Quiz Master</p>
        </div>
      ) : null}
      <button className="button" type="button" onClick={handleDownloadReport}>
        Download PDF Report
      </button>
      <button className="button" type="button" onClick={() => navigate('/analytics')}>
        Open Analytics Dashboard
      </button>
      <button className="button" type="button" onClick={() => navigate('/leaderboard')}>
        View Leaderboard
      </button>
      <button className="button secondary" type="button" onClick={() => navigate('/')}>
        Play Again
      </button>
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  )
}

export default ResultPage
