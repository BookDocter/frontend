import React, { useState } from 'react'
import type { Page } from '../App'
import { useAuth } from '../context/AuthContext'

interface Props {
  navigate: (p: Page) => void
}

export default function LoginPage({ navigate }: Props) {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [focused, setFocused] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return

    setSubmitting(true)
    try {
      const data = await login(email, password)
      if (data.role === 'PATIENT') {
        navigate('doctors')
      } else if (data.role === 'DOCTOR') {
        navigate('doctor-dashboard')
      } else if (data.role === 'ADMIN') {
        navigate('admin-dashboard')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle = (field: string): React.CSSProperties => ({
    width: '100%',
    padding: '13px 14px',
    borderRadius: 8,
    border: `1.5px solid ${focused === field ? '#2F6FED' : '#E2E8F0'}`,
    outline: 'none',
    fontSize: 14,
    fontFamily: "'Inter', sans-serif",
    color: '#0F172A',
    background: '#fff',
    boxSizing: 'border-box',
    boxShadow: focused === field ? '0 0 0 3px rgba(47,111,237,0.1)' : 'none',
    transition: 'all 0.15s',
  })

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #EBF1FD 0%, #F0F9FF 50%, #F8FAFC 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px 120px',
      }}
    >
      {/* Logo */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, cursor: 'pointer' }}
        onClick={() => navigate('landing')}
      >
        <div style={{ width: 36, height: 36, background: '#2F6FED', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
            <path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>
        <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 20, color: '#0F172A' }}>MediBook</span>
      </div>

      {/* Card */}
      <div
        style={{
          background: '#fff',
          borderRadius: 20,
          padding: '44px 48px',
          width: '100%',
          maxWidth: 440,
          boxShadow: '0 4px 12px rgba(0,0,0,0.06), 0 16px 40px rgba(0,0,0,0.06)',
          border: '1px solid #E2E8F0',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div
            style={{
              width: 56,
              height: 56,
              background: '#EBF1FD',
              borderRadius: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <svg width="26" height="26" fill="none" viewBox="0 0 24 24">
              <path d="M15 3H9a2 2 0 00-2 2v14a2 2 0 002 2h6a2 2 0 002-2V5a2 2 0 00-2-2z" stroke="#2F6FED" strokeWidth="2" />
              <circle cx="12" cy="10" r="3" stroke="#2F6FED" strokeWidth="2" />
              <path d="M6 20c0-2.8 2.7-5 6-5s6 2.2 6 5" stroke="#2F6FED" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <h1
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontSize: 24,
              fontWeight: 700,
              color: '#0F172A',
              margin: '0 0 6px',
              letterSpacing: '-0.3px',
            }}
          >
            Welcome back
          </h1>
          <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>Sign in to your MediBook account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="jane@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused(null)}
              style={inputStyle('email')}
              required
              disabled={submitting}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Password</label>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocused('password')}
                onBlur={() => setFocused(null)}
                style={{ ...inputStyle('password'), paddingRight: 44 }}
                required
                disabled={submitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94A3B8',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? (
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" />
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, marginTop: 16, cursor: 'pointer' }}>
            <input type="checkbox" style={{ accentColor: '#2F6FED', width: 15, height: 15 }} />
            <span style={{ fontSize: 13, color: '#64748B' }}>Keep me signed in</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: 10,
              border: 'none',
              background: 'linear-gradient(135deg, #2F6FED, #1E56C8)',
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              fontFamily: "'Inter', sans-serif",
              boxShadow: '0 4px 16px rgba(47,111,237,0.32)',
              marginBottom: 16,
              opacity: submitting ? 0.8 : 1,
            }}
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#64748B', margin: '20px 0 0' }}>
          New to MediBook?{' '}
          <button
            onClick={() => navigate('register')}
            style={{ background: 'none', border: 'none', color: '#2F6FED', fontWeight: 600, cursor: 'pointer', fontSize: 13, fontFamily: "'Inter', sans-serif" }}
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  )
}
