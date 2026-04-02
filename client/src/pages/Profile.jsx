import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/PostCard'

export default function Profile() {
  const { userId } = useParams()
  const { user: me, updateUser } = useAuth()
  const navigate = useNavigate()

  const isOwnProfile = !userId || (me && userId === me._id)
  const targetId = isOwnProfile ? me?._id : userId

  const [profileUser, setProfileUser] = useState(isOwnProfile ? me : null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', bio: '' })
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    if (!targetId) { navigate('/login'); return }

    const fetchProfile = async () => {
      try {
        if (!isOwnProfile) {
          // Fetch user's posts and infer user from first post author
          const postRes = await api.get(`/posts/user/${targetId}`)
          setPosts(postRes.data)
          if (postRes.data.length > 0) {
            setProfileUser(postRes.data[0].author)
          }
        } else {
          setProfileUser(me)
          const postRes = await api.get(`/posts/user/${targetId}`)
          setPosts(postRes.data)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [targetId, isOwnProfile, me])

  const startEdit = () => {
    setForm({ name: profileUser.name, bio: profileUser.bio || '' })
    setEditing(true)
    setSaveError('')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setSaveError('Name is required')
    setSaving(true)
    setSaveError('')
    try {
      const res = await api.put('/auth/profile', { name: form.name.trim(), bio: form.bio })
      setProfileUser(res.data)
      updateUser(res.data)
      setEditing(false)
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId))
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    )
  }

  const displayName = profileUser?.name || 'Unknown User'
  const bio = profileUser?.bio || ''

  return (
    <div className="profile-page">
      <div className="container">
        {/* Profile Header */}
        <div className="profile-header-card">
          <div className="profile-big-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="profile-name">{displayName}</div>
          {bio && <div className="profile-bio">{bio}</div>}

          <div className="profile-meta">
            <div className="profile-stat">
              <div className="profile-stat-value">{posts.length}</div>
              <div className="profile-stat-label">Posts</div>
            </div>
          </div>

          {isOwnProfile && me && (
            <button
              id="edit-profile-btn"
              className="btn btn-ghost btn-sm"
              onClick={startEdit}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit Profile
            </button>
          )}
        </div>

        {/* Edit Form */}
        {editing && (
          <form className="profile-edit-form" onSubmit={handleSave}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Edit Profile</h2>
            {saveError && <p className="form-error">⚠ {saveError}</p>}
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">Name</label>
              <input
                id="profile-name"
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                maxLength={50}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="profile-bio">Bio</label>
              <textarea
                id="profile-bio"
                className="form-textarea"
                placeholder="Tell us about yourself"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                maxLength={200}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                id="save-profile-btn"
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={saving}
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Posts */}
        <div className="profile-posts-title">
          {isOwnProfile ? 'My Posts' : `${displayName}'s Posts`}
        </div>

        {posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <div className="empty-state-title">No posts yet</div>
            <div className="empty-state-text">
              {isOwnProfile ? 'Share your first post!' : 'This user hasn\'t posted yet.'}
            </div>
          </div>
        ) : (
          <div className="feed-layout">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onDelete={handlePostDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
