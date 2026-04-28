import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function ProcessingPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const keywords = useMemo(() => {
    const raw = sessionStorage.getItem('keywords')
    return raw ? JSON.parse(raw) : []
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="page">
      <h1 className="title">Processing PPT</h1>
      {loading ? (
        <>
          <div className="spinner" />
          <div className="skeleton-line" />
          <p>Please wait while we extract text and create MCQ questions.</p>
        </>
      ) : (
        <>
          {/* Feature: highlight keywords before quiz begins */}
          <p>Important keywords detected from your PPT:</p>
          <div className="chip-wrap">
            {keywords.length ? keywords.map((word) => <span key={word} className="chip">{word}</span>) : <span className="chip">cloud</span>}
          </div>
          <button className="button" type="button" onClick={() => navigate('/quiz')}>
            Start Quiz
          </button>
        </>
      )}
    </div>
  )
}

export default ProcessingPage
