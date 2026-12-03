import React, { useState } from 'react'
import type { Page } from '../App'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/ThemeToggle'

interface Props {
  navigate: (p: Page) => void
}

export default function RegisterPage({ navigate }: Props) {
  const { register, showToast } = useAuth()
  const [role, setRole] = useState<'patient' | 'doctor'>('patient')
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    specialty: 'General Practice',
    experience: '',
    license: '',
  })
  
  const [focused, setFocused] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const specialties = ['General Practice', 'Cardiology', 'Neurology', 'Dermatology', 'Orthopedics', 'Pediatrics', 'Psychiatry', 'Oncology']

  const handleChange = (field: string, val: string) => {
    setFormData((prev) => ({ ...prev, [field]: val }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password || !formData.phone) {
      showToast('Please fill in all required fields.', 'error')
      return
    }

    if (formData.password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match.', 'error')
      return
    }

    setSubmitting(true)
    try {
      await register({
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: role.toUpperCase() // 'PATIENT' or 'DOCTOR'
      })
      
      // On success, redirect to login
      navigate('login')
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle = (isFocused?: boolean): React.CSSProperties => ({
    width: '100%',
    padding: '12px 14px',
    borderRadius: 8,
    border: `1.5px solid ${isFocused ? 'var(--mb-accent)' : 'var(--mb-border)'}`,
    outline: 'none',
    fontFamily: 'var(--font-body)',
    color: 'var(--mb-text)',
    background: 'var(--mb-surface-2)',
    boxSizing: 'border-box',
    boxShadow: isFocused ? '0 0 0 3px var(--mb-focus-ring)' : 'none',
    transition: 'all 0.15s',
  })

  return (
    <div className="mb-auth-page">
      {/* Top bar */}
      <div className="mb-auth-topbar">
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          onClick={() => navigate('landing')}
        >
          <div style={{ width: 36, height: 36, background: 'var(--mb-accent)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
              <path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, color: 'var(--mb-text)' }}>MediBook</span>
        </div>
        <ThemeToggle />
      </div>

      {/* Card */}
      <div className="mb-auth-card" style={{ maxWidth: 520 }}>
        <div style={{ marginBottom: 28, textAlign: 'center' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(22px, 4vw, 26px)',
              fontWeight: 700,
              color: 'var(--mb-text)',
              margin: '0 0 6px',
              letterSpacing: '-0.3px',
            }}
          >
            Create your account
          </h1>
          <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: 0 }}>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('login')}
              style={{ background: 'none', border: 'none', color: 'var(--mb-accent)', fontWeight: 600, cursor: 'pointer', fontSize: 14, fontFamily: 'var(--font-body)' }}
            >
              Sign in
            </button>
          </p>
        </div>

        {/* Role toggle */}
        <div
          style={{
            display: 'flex',
            background: 'var(--mb-surface-2)',
            border: '1px solid var(--mb-border)',
            borderRadius: 10,
            padding: 4,
            marginBottom: 28,
          }}
        >
          {(['patient', 'doctor'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              style={{
                flex: 1,
                minWidth: 0,
                padding: '10px 8px',
                borderRadius: 8,
                border: 'none',
                background: role === r ? 'var(--mb-surface)' : 'transparent',
                color: role === r ? 'var(--mb-text)' : 'var(--mb-text-muted)',
                fontSize: 13,
                fontWeight: role === r ? 600 : 500,
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
                boxShadow: role === r ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                whiteSpace: 'nowrap',
              }}
            >
              {r === 'patient' ? (
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                  <path d="M9 12h6M12 9v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <rect x="3" y="6" width="18" height="15" rx="3" stroke="currentColor" strokeWidth="2" />
                  <path d="M9 6V5a3 3 0 116 0v1" stroke="currentColor" strokeWidth="2" />
                </svg>
              )}
              {r === 'patient' ? "I'm a Patient" : "I'm a Doctor"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Name row */}
          <div className="mb-auth-name-grid">
            {['firstName', 'lastName'].map((field) => (
              <div key={field}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>
                  {field === 'firstName' ? 'First Name' : 'Last Name'}
                </label>
                <input
                  type="text"
                  placeholder={field === 'firstName' ? 'Jane' : 'Doe'}
                  value={formData[field as keyof typeof formData]}
                  onChange={(e) => handleChange(field, e.target.value)}
                  onFocus={() => setFocused(field)}
                  onBlur={() => setFocused(null)}
                  style={inputStyle(focused === field)}
                  required
                  disabled={submitting}
                />
              </div>
            ))}
          </div>

          {/* Email */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Email Address</label>
            <input
              type="email"
              placeholder="jane@example.com"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused(null)}
              style={inputStyle(focused === 'email')}
              required
              disabled={submitting}
            />
          </div>

          {/* Phone */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Phone Number</label>
            <input
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              onFocus={() => setFocused('phone')}
              onBlur={() => setFocused(null)}
              style={inputStyle(focused === 'phone')}
              required
              disabled={submitting}
            />
          </div>

          {/* Doctor-specific fields info */}
          {role === 'doctor' && (
            <>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Specialization</label>
                <select
                  value={formData.specialty}
                  onChange={(e) => handleChange('specialty', e.target.value)}
                  onFocus={() => setFocused('specialty')}
                  onBlur={() => setFocused(null)}
                  style={{ ...inputStyle(focused === 'specialty'), cursor: 'pointer' }}
                  disabled={submitting}
                >
                  {specialties.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </>
          )}

          {/* Password */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Password</label>
            <input
              type="password"
              placeholder="Min. 6 characters"
              value={formData.password}
              onChange={(e) => handleChange('password', e.target.value)}
              onFocus={() => setFocused('password')}
              onBlur={() => setFocused(null)}
              style={inputStyle(focused === 'password')}
              minLength={6}
              required
              disabled={submitting}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Confirm Password</label>
            <input
              type="password"
              placeholder="Repeat password"
              value={formData.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              onFocus={() => setFocused('confirmPassword')}
              onBlur={() => setFocused(null)}
              style={inputStyle(focused === 'confirmPassword')}
              required
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              minHeight: 46,
              padding: '13px 16px',
              borderRadius: 10,
              border: 'none',
              background: 'var(--mb-accent)',
              color: 'var(--mb-accent-fg)',
              fontSize: 15,
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-body)',
              boxShadow: 'var(--mb-shadow-sm)',
              letterSpacing: '0.2px',
              opacity: submitting ? 0.8 : 1,
            }}
          >
            {submitting ? 'Creating Account...' : (role === 'doctor' ? 'Submit for Verification' : 'Create Account')}
          </button>
        </form>

        {role === 'doctor' && (
          <div
            style={{
              marginTop: 16,
              padding: '12px 14px',
              background: 'var(--mb-stat-warn-bg)',
              border: '1px solid var(--mb-stat-warn-border)',
              borderRadius: 8,
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
            }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 1 }}>
              <path d="M12 8v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="var(--mb-warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p style={{ fontSize: 12, color: 'var(--mb-stat-warn-text)', margin: 0, lineHeight: 1.5, wordBreak: 'break-word' }}>
              Doctor accounts require admin verification before going live. A default admin will review and approve the request.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
