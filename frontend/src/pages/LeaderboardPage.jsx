import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

function LeaderboardPage() {
  const navigate = useNavigate()
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await api.get('/leaderboard')
        setScores(response.data.scores || [])
      } catch (error) {
        console.error('Failed to fetch leaderboard', error)
      } finally {
        setLoading(false)
      }
    }
    fetchLeaderboard()
  }, [])

  return (
    <div className="page">
      <h1 className="title">Leaderboard</h1>
      {loading ? (
        <p>Loading scores...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Username</th>
              <th>Score</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((item, index) => (
              <tr key={`${item.username}-${item.date}-${index}`} className="leader-row">
                <td>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                </td>
                <td>{item.username}</td>
                <td>{item.score}</td>
                <td>{new Date(item.date).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button className="button" type="button" onClick={() => navigate('/')}>
        Back to Home
      </button>
      <button className="button secondary" type="button" onClick={() => navigate('/dashboard')}>
        Open Dashboard
      </button>
    </div>
  )
}

export default LeaderboardPage
