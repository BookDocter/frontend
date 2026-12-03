import { useState, useEffect } from 'react'
import type { Page } from '../App'
import { useAuth } from '../context/AuthContext'
import API from '../services/api'
import ThemeToggle from '../components/ThemeToggle'

interface Props {
  navigate: (p: Page, extraParams?: { doctorId?: string }) => void
}

const doctors = [
  {
    name: 'Dr. Sarah Mitchell',
    specialty: 'Cardiologist',
    experience: '14 yrs',
    rating: 4.9,
    reviews: 312,
    fee: '$120',
    img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&auto=format',
    available: true,
  },
  {
    name: 'Dr. James Okafor',
    specialty: 'Neurologist',
    experience: '11 yrs',
    rating: 4.8,
    reviews: 256,
    fee: '$140',
    img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&auto=format',
    available: true,
  },
  {
    name: 'Dr. Priya Sharma',
    specialty: 'Dermatologist',
    experience: '9 yrs',
    rating: 4.9,
    reviews: 189,
    fee: '$95',
    img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop&auto=format',
    available: false,
  },
  {
    name: 'Dr. Marcus Chen',
    specialty: 'Orthopedist',
    experience: '16 yrs',
    rating: 4.7,
    reviews: 421,
    fee: '$130',
    img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop&auto=format',
    available: true,
  },
]

const steps = [
  {
    num: '01',
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="7" stroke="var(--mb-accent)" strokeWidth="2" />
        <path d="M20 20l-3-3" stroke="var(--mb-accent)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    title: 'Find Your Doctor',
    desc: 'Search by specialty, location, or name. Browse verified profiles with ratings and reviews.',
  },
  {
    num: '02',
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <rect x="3" y="4" width="18" height="17" rx="3" stroke="var(--mb-accent)" strokeWidth="2" />
        <path d="M3 9h18M8 2v4M16 2v4" stroke="var(--mb-accent)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    title: 'Book a Slot',
    desc: 'Choose your preferred date and time from real-time availability. No phone calls needed.',
  },
  {
    num: '03',
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M9 12l2 2 4-4" stroke="var(--mb-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="9" stroke="var(--mb-accent)" strokeWidth="2" />
      </svg>
    ),
    title: 'Get Confirmed',
    desc: 'Receive instant confirmation with appointment details and reminders via email.',
  },
]

const specialties = ['Cardiology', 'Neurology', 'Dermatology', 'Orthopedics', 'Pediatrics', 'Psychiatry']

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--mb-text)' }}>{rating}</span>
    </div>
  )
}

export default function LandingPage({ navigate }: Props) {
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { token, user, logout } = useAuth()
  const [dbDoctors, setDbDoctors] = useState<any[]>([])

  useEffect(() => {
    API.get('/api/doctors')
      .then((res) => {
        setDbDoctors(res.data.slice(0, 4))
      })
      .catch((err) => {
        console.error('Failed to load featured doctors:', err)
      })
  }, [])

  const handleLogout = () => {
    logout()
  }

  const handleGoToDashboard = () => {
    if (user?.role === 'PATIENT') navigate('patient-dashboard')
    else if (user?.role === 'DOCTOR') navigate('doctor-dashboard')
    else if (user?.role === 'ADMIN') navigate('admin-dashboard')
  }

  return (
    <div style={{ background: 'var(--mb-page-bg)', color: 'var(--mb-text)', minHeight: '100vh' }}>
      {/* Navbar */}
      <nav className="mb-nav">
        <div className="mb-nav-inner">
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                background: 'var(--mb-accent)',
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                <path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 20,
                color: 'var(--mb-text)',
                letterSpacing: '-0.3px',
              }}
            >
              MediBook
            </span>
          </div>

          {/* Desktop nav links */}
          <div className="mb-nav-links">
            {['Find Doctors', 'How It Works', 'Specialists'].map((link) => (
              <a
                key={link}
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  if (link === 'Find Doctors') navigate('doctors')
                  else if (link === 'How It Works') document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
                  else if (link === 'Specialists') document.getElementById('specialists')?.scrollIntoView({ behavior: 'smooth' })
                }}
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  color: 'var(--mb-text-secondary)',
                  textDecoration: 'none',
                  padding: '4px 0',
                  borderBottom: '2px solid transparent',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.color = 'var(--mb-accent)'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.color = 'var(--mb-text-secondary)'
                }}
              >
                {link}
              </a>
            ))}
          </div>

          {/* Auth buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ThemeToggle />
            <div className="mb-nav-actions">
            {token && user ? (
              <>
                <button
                  onClick={handleGoToDashboard}
                  style={{
                    padding: '9px 20px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--mb-accent)',
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'var(--mb-accent-fg)',
                    cursor: 'pointer',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = 'var(--mb-accent-hover)'
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'var(--mb-accent)'
                  }}
                >
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: '9px 20px',
                    borderRadius: 8,
                    border: '1.5px solid var(--mb-border)',
                    background: 'transparent',
                    fontSize: 14,
                    fontWeight: 500,
                    color: 'var(--mb-text-secondary)',
                    cursor: 'pointer',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = 'var(--mb-accent)'
                    e.currentTarget.style.color = 'var(--mb-accent)'
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = 'var(--mb-border)'
                    e.currentTarget.style.color = 'var(--mb-text-secondary)'
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate('login')}
                  style={{
                    padding: '9px 20px',
                    borderRadius: 8,
                    border: '1.5px solid var(--mb-border)',
                    background: 'transparent',
                    fontSize: 14,
                    fontWeight: 500,
                    color: 'var(--mb-text-secondary)',
                    cursor: 'pointer',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = 'var(--mb-accent)'
                    e.currentTarget.style.color = 'var(--mb-accent)'
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = 'var(--mb-border)'
                    e.currentTarget.style.color = 'var(--mb-text-secondary)'
                  }}
                >
                  Login
                </button>
                <button
                  onClick={() => navigate('register')}
                  style={{
                    padding: '9px 20px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--mb-accent)',
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'var(--mb-accent-fg)',
                    cursor: 'pointer',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = 'var(--mb-accent-hover)'
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'var(--mb-accent)'
                  }}
                >
                  Get Started
                </button>
              </>
            )}
            </div>

            <button
              type="button"
              className="mb-mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? (
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                  <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mb-mobile-drawer">
            {['Find Doctors', 'How It Works', 'Specialists'].map((link) => (
              <button
                key={link}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  if (link === 'Find Doctors') navigate('doctors')
                  else if (link === 'How It Works') document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
                  else if (link === 'Specialists') document.getElementById('specialists')?.scrollIntoView({ behavior: 'smooth' })
                }}
                style={{
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  padding: '8px 4px',
                  fontSize: 15,
                  fontWeight: 500,
                  color: 'var(--mb-text-secondary)',
                  cursor: 'pointer',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                {link}
              </button>
            ))}
            <div style={{ display: 'flex', gap: 10, paddingTop: 8, borderTop: '1px solid var(--mb-border)' }}>
              {token && user ? (
                <>
                  <button
                    onClick={() => { setMobileMenuOpen(false); handleGoToDashboard() }}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', fontSize: 14, fontWeight: 700, color: 'var(--mb-accent-fg)', cursor: 'pointer' }}
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => { setMobileMenuOpen(false); handleLogout() }}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: '1.5px solid var(--mb-border)', background: 'var(--mb-surface-2)', fontSize: 14, fontWeight: 500, color: 'var(--mb-text-secondary)', cursor: 'pointer' }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => { setMobileMenuOpen(false); navigate('login') }}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: '1.5px solid var(--mb-border)', background: 'var(--mb-surface-2)', fontSize: 14, fontWeight: 500, color: 'var(--mb-text-secondary)', cursor: 'pointer' }}
                  >
                    Login
                  </button>
                  <button
                    onClick={() => { setMobileMenuOpen(false); navigate('register') }}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', fontSize: 14, fontWeight: 700, color: 'var(--mb-accent-fg)', cursor: 'pointer' }}
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="mb-hero">
        {/* Decorative circles */}
        <div
          style={{
            position: 'absolute',
            top: -80,
            right: -80,
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: 'rgba(47,111,237,0.06)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -60,
            left: -60,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'rgba(16,185,129,0.06)',
            pointerEvents: 'none',
          }}
        />

        <div className="mb-hero-grid">
          {/* Left: Copy */}
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'var(--mb-primary-soft)',
                border: '1px solid var(--mb-primary-soft-border)',
                borderRadius: 20,
                padding: '6px 14px',
                marginBottom: 24,
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--mb-success)' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--mb-accent)' }}>
                2,400+ verified doctors available
              </span>
            </div>

            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 'clamp(32px, 5vw, 60px)',
                fontWeight: 800,
                lineHeight: 1.12,
                color: 'var(--mb-text)',
                margin: '0 0 18px',
                letterSpacing: '-0.8px',
              }}
            >
              Your Health,{' '}
              <span style={{ color: 'var(--mb-accent)' }}>Our Priority</span>
            </h1>

            <p className="mb-hero-subtitle">
              Book appointments with top-rated specialists in minutes. Real-time availability,
              instant confirmation, and care that comes to you.
            </p>

            {/* Search bar */}
            <div className="mb-hero-search">
              <div className="mb-hero-search-input-wrap">
                <div style={{ display: 'flex', alignItems: 'center', padding: '0 14px', borderRight: '1.5px solid var(--mb-border)' }}>
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="7" stroke="var(--mb-text-muted)" strokeWidth="2" />
                    <path d="M20 20l-3-3" stroke="var(--mb-text-muted)" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search doctors, specialties..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') navigate('doctors')
                  }}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '15px 14px',
                    border: 'none',
                    outline: 'none',
                    fontSize: 15,
                    color: 'var(--mb-text)',
                    background: 'transparent',
                    fontFamily: "'Inter', sans-serif",
                  }}
                />
              </div>
              <button
                onClick={() => navigate('doctors')}
                className="mb-hero-search-btn"
              >
                Book Appointment
              </button>
            </div>

            {/* Trust indicators */}
            <div className="mb-hero-stats">
              {[
                { val: '50K+', label: 'Patients served' },
                { val: '2,400+', label: 'Verified doctors' },
                { val: '4.9★', label: 'Average rating' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--mb-text)' }}>
                    {stat.val}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--mb-text-muted)', marginTop: 2 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Hero image */}
          <div style={{ position: 'relative' }}>
            <div
              style={{
                borderRadius: 24,
                overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(47,111,237,0.15), 0 4px 16px rgba(0,0,0,0.08)',
                position: 'relative',
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=700&h=500&fit=crop&auto=format"
                alt="Doctor with patient in a bright, modern clinic"
                className="mb-hero-img"
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(47,111,237,0.12) 0%, transparent 60%)',
                }}
              />
            </div>

            {/* Floating card: next appointment */}
            <div className="mb-hero-float-appt">
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'var(--mb-stat-ok-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                  <path d="M9 12l2 2 4-4" stroke="var(--mb-success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="12" r="9" stroke="var(--mb-success)" strokeWidth="2" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--mb-text-muted)', marginBottom: 2 }}>Next Appointment</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--mb-text)' }}>Dr. Sarah Mitchell</div>
                <div style={{ fontSize: 12, color: 'var(--mb-accent)', marginTop: 1 }}>Today, 3:00 PM</div>
              </div>
            </div>

            {/* Floating card: rating */}
            <div className="mb-hero-float-rating">
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--mb-text)', fontFamily: 'var(--font-display)' }}>4.9</div>
              <div style={{ display: 'flex', gap: 2, justifyContent: 'center', margin: '4px 0' }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill="var(--mb-warning)">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>
              <div style={{ fontSize: 11, color: 'var(--mb-text-muted)' }}>2.3k reviews</div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialty chips */}
      <section id="specialists" className="mb-section-compact">
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <p style={{ textAlign: 'center', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 20 }}>
            Browse by Specialty
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            {specialties.map((s) => (
              <button
                key={s}
                onClick={() => navigate('doctors')}
                style={{
                  padding: '10px 20px',
                  borderRadius: 24,
                  border: '1.5px solid var(--mb-border)',
                  background: 'var(--mb-surface)',
                  fontSize: 14,
                  fontWeight: 500,
                  color: 'var(--mb-text-secondary)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-body)',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'var(--mb-primary-soft)'
                  e.currentTarget.style.borderColor = 'var(--mb-accent)'
                  e.currentTarget.style.color = 'var(--mb-accent)'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'var(--mb-surface)'
                  e.currentTarget.style.borderColor = 'var(--mb-border)'
                  e.currentTarget.style.color = 'var(--mb-text-secondary)'
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mb-section" style={{ background: 'var(--mb-bg)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--mb-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 12 }}>
              Simple Process
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(28px, 4vw, 42px)',
                fontWeight: 700,
                color: 'var(--mb-text)',
                margin: 0,
                letterSpacing: '-0.5px',
              }}
            >
              Book in 3 Easy Steps
            </h2>
          </div>

          <div className="mb-steps-grid">
            {/* Connector line */}
            <div className="mb-steps-connector" />

            {steps.map((step, i) => (
              <div key={i} className="mb-step-card">
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 20,
                    background: 'var(--mb-primary-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 20px',
                  }}
                >
                  {step.icon}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'var(--mb-text-subtle)',
                    letterSpacing: '1px',
                    marginBottom: 8,
                  }}
                >
                  STEP {step.num}
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 20,
                    fontWeight: 700,
                    color: 'var(--mb-text)',
                    margin: '0 0 12px',
                  }}
                >
                  {step.title}
                </h3>
                <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--mb-text-muted)', margin: 0 }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Doctors */}
      <section className="mb-section">
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 48,
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--mb-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 8 }}>
                Top Rated
              </p>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(24px, 3.5vw, 38px)',
                  fontWeight: 700,
                  color: 'var(--mb-text)',
                  margin: 0,
                  letterSpacing: '-0.5px',
                }}
              >
                Featured Doctors
              </h2>
            </div>
            <button
              onClick={() => navigate('doctors')}
              style={{
                padding: '10px 24px',
                borderRadius: 8,
                border: '1.5px solid var(--mb-accent)',
                background: 'transparent',
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--mb-accent)',
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'var(--mb-primary-soft)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'transparent'
              }}
            >
              View All Doctors →
            </button>
          </div>

          <div className="mb-doctors-grid">
            {(dbDoctors.length > 0 ? dbDoctors : doctors).map((doc) => {
              const docId = 'userId' in doc ? doc.userId : null
              const isAvailable = 'userId' in doc 
                ? (doc.availableSlots && doc.availableSlots.some((s: any) => !s.isBooked))
                : doc.available
              const specText = 'userId' in doc ? doc.specialization : doc.specialty
              const expText = 'userId' in doc ? `${doc.experience} Years` : doc.experience
              const feeVal = 'userId' in doc ? `$${doc.consultationFee}` : doc.fee
              const photoSrc = 'userId' in doc ? (doc.photoUrl || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&auto=format') : doc.img
              const docRating = 'userId' in doc ? doc.rating : doc.rating

              return (
                <div
                  key={doc.name}
                  style={{
                    background: 'var(--mb-surface)',
                    borderRadius: 16,
                    border: '1px solid var(--mb-border)',
                    overflow: 'hidden',
                    boxShadow: 'var(--mb-shadow-sm)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onClick={() => navigate('doctor-detail', docId ? { doctorId: docId } : undefined)}
                  onMouseOver={(e) => {
                    ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--mb-shadow-md)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = 'var(--mb-accent)'
                    ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                  }}
                  onMouseOut={(e) => {
                    ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--mb-shadow-sm)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = 'var(--mb-border)'
                    ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                  }}
                >
                  <div style={{ position: 'relative' }}>
                    <img
                      src={photoSrc}
                      alt={doc.name}
                      style={{
                        width: '100%',
                        height: 200,
                        objectFit: 'cover',
                        display: 'block',
                        background: 'var(--mb-surface-2)',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        background: isAvailable ? 'var(--mb-badge-completed-bg)' : 'var(--mb-surface-2)',
                        color: isAvailable ? 'var(--mb-badge-completed-text)' : 'var(--mb-text-muted)',
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: 20,
                      }}
                    >
                      {isAvailable ? '● Available' : '○ Unavailable'}
                    </div>
                  </div>
                  <div style={{ padding: '20px 20px 24px' }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 4px' }}>
                      {doc.name}
                    </h3>
                    <p style={{ fontSize: 13, color: 'var(--mb-accent)', fontWeight: 500, margin: '0 0 14px' }}>
                      {specText}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                      <div style={{ fontSize: 13, color: 'var(--mb-text-muted)' }}>
                        {expText} exp.
                      </div>
                      <StarRating rating={docRating || 5.0} />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                        paddingTop: 14,
                        borderTop: '1px solid var(--mb-border-soft)',
                      }}
                    >
                      <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--mb-text)', fontFamily: 'var(--font-display)' }}>
                        {feeVal}
                        <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--mb-text-muted)' }}>/visit</span>
                      </span>
                      <button
                        style={{
                          padding: '8px 18px',
                          borderRadius: 8,
                          border: 'none',
                          background: 'var(--mb-accent)',
                          color: 'var(--mb-accent-fg)',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontFamily: 'var(--font-body)',
                        }}
                      >
                        View Profile
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mb-cta-banner">
        <div
          style={{
            position: 'absolute',
            top: -40,
            right: -40,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'rgba(32, 198, 183, 0.08)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -60,
            left: 60,
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: 'rgba(56, 189, 248, 0.06)',
          }}
        />
        <div className="mb-cta-inner">
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(24px, 3vw, 36px)',
                fontWeight: 700,
                color: '#F1F5F9',
                margin: '0 0 12px',
                letterSpacing: '-0.5px',
              }}
            >
              Ready to get the care you deserve?
            </h2>
            <p style={{ fontSize: 16, color: '#A3B3C7', margin: 0 }}>
              Join 50,000+ patients who trust MediBook for their healthcare needs.
            </p>
          </div>
          <div className="mb-cta-actions">
            <button
              onClick={() => navigate('register')}
              style={{
                padding: '14px 32px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--mb-accent)',
                color: 'var(--mb-accent-fg)',
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
                boxShadow: 'var(--mb-shadow-sm)',
              }}
            >
              Create Free Account
            </button>
            <button
              onClick={() => navigate('doctors')}
              style={{
                padding: '14px 32px',
                borderRadius: 10,
                border: '1.5px solid rgba(241, 245, 249, 0.3)',
                background: 'transparent',
                color: '#F1F5F9',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
              }}
            >
              Browse Doctors
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mb-footer">
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div className="mb-footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    background: 'var(--mb-accent)',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: '#F1F5F9' }}>
                  MediBook
                </span>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.65, color: '#A3B3C7', margin: '0 0 20px', maxWidth: 320 }}>
                Connecting patients with the right doctors, at the right time. Healthcare made simple, accessible, and trustworthy.
              </p>
            </div>

            {[
              { title: 'Patients', links: ['Find Doctors', 'Book Appointment', 'My Dashboard', 'Medical Records'] },
              { title: 'Doctors', links: ['Join as Doctor', 'Manage Schedule', 'Doctor Portal', 'Earnings'] },
              { title: 'Company', links: ['About Us', 'Careers', 'Blog', 'Contact'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, color: '#F1F5F9', margin: '0 0 16px' }}>
                  {col.title}
                </h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {col.links.map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        style={{ fontSize: 14, color: '#718198', textDecoration: 'none' }}
                        onMouseOver={(e) => { e.currentTarget.style.color = '#F1F5F9' }}
                        onMouseOut={(e) => { e.currentTarget.style.color = '#718198' }}
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div
            style={{
              paddingTop: 24,
              borderTop: '1px solid #26364B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <p style={{ fontSize: 13, color: '#718198', margin: 0 }}>
              © 2025 MediBook Inc. All rights reserved.
            </p>
            <div className="mb-footer-links">
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((l) => (
                <a key={l} href="#" style={{ fontSize: 13, color: '#718198', textDecoration: 'none' }}>
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
