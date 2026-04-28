import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import HomePage from './pages/HomePage'
import ProcessingPage from './pages/ProcessingPage'
import QuizPage from './pages/QuizPage'
import ResultPage from './pages/ResultPage'
import LeaderboardPage from './pages/LeaderboardPage'
import DashboardPage from './pages/DashboardPage'
import AnalyticsPage from './pages/AnalyticsPage'

function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true')

  useEffect(() => {
    document.body.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    localStorage.setItem('darkMode', String(darkMode))
  }, [darkMode])

  return (
    <button className="theme-toggle" type="button" onClick={() => setDarkMode((prev) => !prev)}>
      {darkMode ? '☀ Light Mode' : '🌙 Dark Mode'}
    </button>
  )
}

function App() {
  const location = useLocation()
  const pageKey = useMemo(() => location.pathname, [location.pathname])

  return (
    <div className="app-shell">
      {/* Feature: dark mode toggle with localStorage persistence */}
      <ThemeToggle />
      <div key={pageKey} className="page-transition">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/processing" element={<ProcessingPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/result" element={<ResultPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
