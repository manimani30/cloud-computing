import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

function HomePage() {
  const [username, setUsername] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [toast, setToast] = useState('')
  const navigate = useNavigate()

  const handleUpload = async (event) => {
    event.preventDefault()
    setError('')

    if (!username.trim() || !file) {
      setError('Please enter username and select a PPTX file.')
      return
    }

    const formData = new FormData()
    formData.append('pptFile', file)

    try {
      setUploadProgress(0)
      setUploadSuccess(false)
      sessionStorage.setItem('username', username.trim())
      const uploadResponse = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (!event.total) return
          const progress = Math.round((event.loaded * 100) / event.total)
          setUploadProgress(progress)
        },
      })
      const quizResponse = await api.post('/generate-quiz', {
        text: uploadResponse.data.text,
      })
      sessionStorage.setItem('pptText', uploadResponse.data.text || '')
      sessionStorage.setItem('questions', JSON.stringify(quizResponse.data.questions))
      sessionStorage.setItem('keywords', JSON.stringify(quizResponse.data.keywords || []))
      setUploadSuccess(true)
      setToast('Quiz Generated!')
      setTimeout(() => setToast(''), 2500)
      navigate('/processing')
    } catch (uploadError) {
      setError(uploadError.response?.data?.message || 'Failed to upload and process PPT.')
      navigate('/')
    }
  }

  const handleFileDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    const droppedFile = event.dataTransfer.files?.[0]
    if (droppedFile?.name?.toLowerCase().endsWith('.pptx')) {
      setFile(droppedFile)
      setError('')
    } else {
      setError('Please drop a valid .pptx file.')
    }
  }

  return (
    <div className="page home-page">
      <div className="hero-logo">Q</div>
      <h1 className="title">Cloud PPT to Quiz Generator</h1>
      <p className="tagline">Turn PPT into Smart Quiz Instantly</p>

      <button className="button secondary" type="button" onClick={() => navigate('/dashboard')}>
        Open Dashboard
      </button>

      <form onSubmit={handleUpload}>
        <div className="input-with-icon" title="Type your display name">
          <span className="input-icon">👤</span>
          <input
            className="input icon-input"
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>

        <label
          className={`upload-dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleFileDrop}
          title="Drag and drop your PPTX file"
        >
          <input
            className="hidden-file-input"
            type="file"
            accept=".pptx"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
          <p>Drag & drop PPT file here or click to browse</p>
          {file ? <strong>Selected: {file.name}</strong> : <span>No file selected yet</span>}
        </label>

        {uploadProgress > 0 ? (
          <div className="upload-progress">
            <div className="upload-progress-fill" style={{ width: `${uploadProgress}%` }} />
          </div>
        ) : null}
        {uploadSuccess ? <div className="success-check">✓ Upload complete</div> : null}

        <button className="button pulse-button" type="submit">
          Start Quiz Generation
        </button>
      </form>
      {error ? <p className="error-text">{error}</p> : null}
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  )
}

export default HomePage
