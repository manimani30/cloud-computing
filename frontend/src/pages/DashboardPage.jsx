import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api'

function DashboardPage() {
  const navigate = useNavigate()
  const username = sessionStorage.getItem('username') || 'Anonymous'
  const [stats, setStats] = useState(null)
  const [analytics, setAnalytics] = useState(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Feature: card-based dashboard metrics.
        const response = await api.get(`/user-stats/${username}`)
        setStats(response.data.stats)
        const analyticsResponse = await api.get(`/analytics/${username}`)
        setAnalytics(analyticsResponse.data.analytics)
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error)
      }
    }
    fetchStats()
  }, [username])

  return (
    <div className="page">
      <h1 className="title">Learning Dashboard</h1>
      <p>Welcome, {username}</p>
      <div className="card-grid">
        <div className="stat-card">
          <h3>Total Quizzes Taken</h3>
          <p>{stats?.totalQuizzes ?? 0}</p>
        </div>
        <div className="stat-card">
          <h3>Highest Score</h3>
          <p>{stats?.highestScore ?? 0}</p>
        </div>
        <div className="stat-card">
          <h3>Average Accuracy</h3>
          <p>{stats?.accuracy ?? 0}%</p>
        </div>
        <div className="stat-card">
          <h3>Current Level</h3>
          <p>{stats?.level ?? 'Beginner'}</p>
        </div>
      </div>
      <div className="chart-box">
        <h3>Score Trend</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={analytics?.scoreSeries || []}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="score" fill="#6366f1" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="chart-box">
        <h3>Correct vs Wrong</h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={[
                { name: 'Correct', value: analytics?.totalCorrect || 0 },
                { name: 'Wrong', value: analytics?.totalWrong || 0 },
              ]}
              dataKey="value"
              outerRadius={72}
              label
            >
              <Cell fill="#10b981" />
              <Cell fill="#ef4444" />
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <button className="button" type="button" onClick={() => navigate('/')}>
        Start New Quiz
      </button>
      <button className="button secondary" type="button" onClick={() => navigate('/analytics')}>
        Open Analytics
      </button>
    </div>
  )
}

export default DashboardPage
