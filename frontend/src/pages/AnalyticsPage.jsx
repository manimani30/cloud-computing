import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api'

function AnalyticsPage() {
  const navigate = useNavigate()
  const username = sessionStorage.getItem('username') || 'Anonymous'
  const [analytics, setAnalytics] = useState(null)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Feature: analytics insights page with charts.
        const response = await api.get(`/analytics/${username}`)
        setAnalytics(response.data.analytics)
      } catch (error) {
        console.error('Failed to fetch analytics', error)
      }
    }
    fetchAnalytics()
  }, [username])

  const pieData = [
    { name: 'Correct', value: analytics?.totalCorrect || 0 },
    { name: 'Wrong', value: analytics?.totalWrong || 0 },
  ]

  return (
    <div className="page">
      <h1 className="title">Analytics Dashboard</h1>
      <p>Accuracy: {analytics?.accuracy ?? 0}%</p>
      <p>
        Correct vs Wrong: {analytics?.totalCorrect ?? 0} / {analytics?.totalWrong ?? 0}
      </p>
      <p>Average Time per Question: {analytics?.avgTimePerQuestion ?? 0}s</p>

      <div className="chart-box">
        <h3>Scores Over Time</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={analytics?.scoreSeries || []}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="score" fill="#2563eb" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-box">
        <h3>Correct vs Incorrect</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={pieData} dataKey="value" outerRadius={85} label>
              <Cell fill="#22c55e" />
              <Cell fill="#ef4444" />
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <button className="button" type="button" onClick={() => navigate('/dashboard')}>
        Back to Dashboard
      </button>
    </div>
  )
}

export default AnalyticsPage
