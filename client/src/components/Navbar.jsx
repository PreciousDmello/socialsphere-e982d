import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const dropRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
    setOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <circle cx="13" cy="13" r="13" fill="url(#lg)" />
            <path d="M8 13c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="13" cy="17" r="2.5" fill="white"/>
            <defs>
              <linearGradient id="lg" x1="0" y1="0" x2="26" y2="26" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6c63ff"/>
                <stop offset="1" stopColor="#a78bfa"/>
              </linearGradient>
            </defs>
          </svg>
          SocialSphere
        </Link>

        {/* Actions */}
        <div className="navbar-actions">
          {user ? (
            <div className="navbar-user" ref={dropRef}>
              <div
                id="nav-user-avatar"
                className="nav-avatar"
                onClick={() => setOpen((v) => !v)}
                title={user.name}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
              {open && (
                <div className="nav-dropdown">
                  <div style={{ padding: '8px 14px 10px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                  </div>
                  <button
                    id="nav-profile-btn"
                    className="dropdown-item"
                    onClick={() => { navigate('/profile'); setOpen(false) }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.58-7 8-7s8 3 8 7"/></svg>
                    My Profile
                  </button>
                  <div className="dropdown-divider" />
                  <button id="nav-logout-btn" className="dropdown-item danger" onClick={handleLogout}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" id="nav-login-link" className="nav-link">Sign In</Link>
              <Link to="/register" id="nav-register-link">
                <button className="btn btn-primary btn-sm">Get Started</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
