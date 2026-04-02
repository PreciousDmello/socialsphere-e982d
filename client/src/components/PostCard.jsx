import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import Comments from './Comments'

function formatDate(dateStr) {
  const d = new Date(dateStr)
  const now = new Date()
  const diff = Math.floor((now - d) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  return d.toLocaleDateString()
}

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [liked, setLiked] = useState(user ? post.likes.includes(user._id) : false)
  const [likeCount, setLikeCount] = useState(post.likes.length)
  const [showComments, setShowComments] = useState(false)
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const isOwner = user && post.author._id === user._id

  const handleLike = async () => {
    if (!user) return navigate('/login')
    try {
      const res = await api.post(`/posts/${post._id}/like`)
      setLiked(res.data.liked)
      setLikeCount(res.data.likes.length)
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return
    setDeleting(true)
    try {
      await api.delete(`/posts/${post._id}`)
      onDelete(post._id)
    } catch (err) {
      console.error(err)
      setDeleting(false)
    }
  }

  return (
    <div className="post-card" id={`post-${post._id}`}>
      {/* Header */}
      <div className="post-card-header">
        <div className="post-author">
          <div
            className="post-avatar"
            onClick={() => navigate(`/profile/${post.author._id}`)}
            title={post.author.name}
          >
            {post.author.name.charAt(0).toUpperCase()}
          </div>
          <div className="post-author-info">
            <span className="post-author-name" onClick={() => navigate(`/profile/${post.author._id}`)}>
              {post.author.name}
            </span>
            <span className="post-time">{formatDate(post.createdAt)}</span>
          </div>
        </div>

        {isOwner && (
          <div className="post-menu">
            <button className="post-menu-btn" onClick={() => setMenuOpen((v) => !v)}>⋯</button>
            {menuOpen && (
              <div className="post-menu-dropdown">
                <button
                  className="dropdown-item danger"
                  onClick={() => { setMenuOpen(false); handleDelete() }}
                  disabled={deleting}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                  {deleting ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="post-content">{post.content}</div>

      {/* Image */}
      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt="Post"
          className="post-image"
          loading="lazy"
        />
      )}

      {/* Actions */}
      <div className="post-actions">
        <button
          id={`like-btn-${post._id}`}
          className={`action-btn ${liked ? 'liked' : ''}`}
          onClick={handleLike}
        >
          <svg viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
          </svg>
          <span className="like-count">{likeCount > 0 ? likeCount : ''}</span>
          {likeCount > 0 ? (likeCount === 1 ? 'Like' : 'Likes') : 'Like'}
        </button>

        <button
          id={`comment-btn-${post._id}`}
          className="action-btn"
          onClick={() => setShowComments((v) => !v)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          <span className="comment-count">{commentsCount > 0 ? commentsCount : ''}</span>
          {commentsCount > 0 ? (commentsCount === 1 ? 'Comment' : 'Comments') : 'Comment'}
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <Comments
          postId={post._id}
          onCountChange={setCommentsCount}
        />
      )}
    </div>
  )
}
