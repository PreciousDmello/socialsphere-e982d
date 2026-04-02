import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Comments({ postId, onCountChange }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    api.get(`/comments/${postId}`)
      .then((res) => {
        setComments(res.data)
        onCountChange(res.data.length)
      })
      .finally(() => setFetching(false))
  }, [postId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return navigate('/login')
    if (!text.trim()) return
    setLoading(true)
    try {
      const res = await api.post(`/comments/${postId}`, { text })
      const updated = [...comments, res.data]
      setComments(updated)
      onCountChange(updated.length)
      setText('')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`)
      const updated = comments.filter((c) => c._id !== commentId)
      setComments(updated)
      onCountChange(updated.length)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="comments-section">
      {/* Input */}
      <form className="comment-input-row" onSubmit={handleSubmit}>
        {user ? (
          <div className="comment-avatar">{user.name.charAt(0).toUpperCase()}</div>
        ) : (
          <div className="comment-avatar" style={{ background: 'var(--bg-input)' }}>?</div>
        )}
        <input
          id={`comment-input-${postId}`}
          className="comment-input"
          placeholder={user ? 'Write a comment…' : 'Sign in to comment'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={!user}
          maxLength={500}
        />
        <button
          type="submit"
          className="comment-submit-btn"
          disabled={loading || !text.trim()}
          aria-label="Post comment"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </form>

      {/* List */}
      {fetching ? (
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <div className="spinner" style={{ width: 24, height: 24, margin: '0 auto', borderWidth: 2 }} />
        </div>
      ) : comments.length === 0 ? (
        <p className="no-comments">No comments yet. Be the first!</p>
      ) : (
        <div className="comment-list">
          {comments.map((c) => (
            <div key={c._id} className="comment-item">
              <div className="comment-avatar">{c.author.name.charAt(0).toUpperCase()}</div>
              <div className="comment-bubble">
                <div className="comment-author-name">{c.author.name}</div>
                <div className="comment-text">{c.text}</div>
              </div>
              {user && c.author._id === user._id && (
                <button
                  className="comment-delete-btn"
                  onClick={() => handleDelete(c._id)}
                  title="Delete comment"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
