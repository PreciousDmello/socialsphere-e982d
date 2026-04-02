import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import CreatePost from '../components/CreatePost'
import PostCard from '../components/PostCard'

export default function Home() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  const fetchPosts = useCallback(async (p = 1, replace = false) => {
    try {
      const res = await api.get(`/posts?page=${p}&limit=10`)
      const { posts: newPosts, pages } = res.data
      setPosts((prev) => (replace ? newPosts : [...prev, ...newPosts]))
      setHasMore(p < pages)
      setPage(p)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts(1, true)
  }, [fetchPosts])

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev])
  }

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId))
  }

  const loadMore = () => {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    fetchPosts(page + 1)
  }

  return (
    <div className="home-page">
      <div className="container">
        {/* Create Post */}
        <CreatePost onPostCreated={handlePostCreated} />

        {/* Feed */}
        <div style={{ marginTop: 16 }}>
          <div className="feed-header" style={{ marginBottom: 16 }}>
            <h1 className="feed-title">
              {user ? '✨ Your Feed' : '🌐 Public Feed'}
            </h1>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div className="spinner" style={{ margin: '0 auto' }} />
            </div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <div className="empty-state-title">No posts yet</div>
              <div className="empty-state-text">Be the first to share something!</div>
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

          {/* Load More */}
          {hasMore && !loading && (
            <div className="load-more-wrap">
              <button
                id="load-more-btn"
                className="btn btn-ghost"
                onClick={loadMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <>
                    <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    Loading…
                  </>
                ) : 'Load More'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
