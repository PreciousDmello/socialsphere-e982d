import { useState, useRef } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function CreatePost({ onPostCreated }) {
  const { user } = useAuth()
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()

  if (!user) return null

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const removeImage = () => {
    setImage(null)
    setPreview(null)
    fileRef.current.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setLoading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('content', content)
      if (image) formData.append('image', image)

      const res = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setContent('')
      removeImage()
      onPostCreated(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post')
    } finally {
      setLoading(false)
    }
  }

  const charLeft = 1000 - content.length
  const charClass = charLeft < 50 ? 'danger' : charLeft < 150 ? 'warn' : ''

  return (
    <div className="create-post-card">
      <form onSubmit={handleSubmit}>
        <div className="create-post-top">
          <div className="create-post-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <textarea
            id="create-post-textarea"
            className="create-post-input"
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1000}
          />
        </div>

        {preview && (
          <div className="image-preview-wrap">
            <img src={preview} alt="Preview" className="image-preview" />
            <button type="button" className="image-remove-btn" onClick={removeImage}>×</button>
          </div>
        )}

        {error && <p className="form-error" style={{ marginTop: 10, paddingLeft: 54 }}>⚠ {error}</p>}

        <div className="create-post-actions">
          <div className="create-post-left">
            <button type="button" className="image-upload-btn" onClick={() => fileRef.current.click()}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Photo
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
            {content.length > 0 && (
              <span className={`char-count ${charClass}`}>{charLeft}</span>
            )}
          </div>
          <button
            id="create-post-submit"
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={loading || !content.trim()}
          >
            {loading ? 'Posting…' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  )
}
