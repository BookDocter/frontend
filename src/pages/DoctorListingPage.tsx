import { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/ThemeToggle'

interface Props {
  navigate: (p: Page, params?: { doctorId?: string }) => void
}

export interface DoctorDto {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  availableSlots: any[];
  clinicAddress: string;
  bio: string;
  photoUrl: string;
  isApproved: boolean;
  rating: number;
}

const specialties = ['All', 'General Medicine', 'Cardiology', 'Dermatology', 'Orthopedics', 'Pediatrics', 'Psychiatry']

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--mb-warning)">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--mb-text)' }}>{rating ? rating.toFixed(1) : '5.0'}</span>
      <span style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>(Verified)</span>
    </div>
  )
}

export default function DoctorListingPage({ navigate }: Props) {
  const { user, token, logout, showToast } = useAuth()
  const [doctors, setDoctors] = useState<DoctorDto[]>([])
  const [search, setSearch] = useState('')
  const [activeSpecialty, setActiveSpecialty] = useState('All')
  const [sortBy, setSortBy] = useState('rating')
  const [loading, setLoading] = useState(true)

  const fetchDoctors = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (activeSpecialty !== 'All') {
        params.specialization = activeSpecialty
      }
      if (search.trim()) {
        params.name = search.trim()
      }
      const res = await API.get('/api/doctors', { params })
      setDoctors(res.data)
    } catch (err) {
      console.error(err)
      showToast('Failed to retrieve doctors list.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Fetch with debounced search
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchDoctors()
    }, 300)
    return () => clearTimeout(delayDebounce)
  }, [search, activeSpecialty])

  const handleLogout = () => {
    logout()
    navigate('landing')
  }

  const handleGoToDashboard = () => {
    if (user?.role === 'PATIENT') navigate('patient-dashboard')
    else if (user?.role === 'DOCTOR') navigate('doctor-dashboard')
    else if (user?.role === 'ADMIN') navigate('admin-dashboard')
  }

  const sortedDoctors = [...doctors].sort((a, b) => {
    if (sortBy === 'rating') return (b.rating || 5.0) - (a.rating || 5.0)
    if (sortBy === 'experience') return b.experience - a.experience
    if (sortBy === 'fee-low') return a.consultationFee - b.consultationFee
    if (sortBy === 'fee-high') return b.consultationFee - a.consultationFee
    return 0
  })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--mb-bg)' }}>
      {/* Top bar */}
      <div className="mb-listing-bar">
        <div className="mb-listing-bar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('landing')}>
            <div style={{ width: 32, height: 32, background: 'var(--mb-accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--mb-text)' }}>MediBook</span>
          </div>

          {/* Search */}
          <div className="mb-listing-search">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" stroke="var(--mb-text-muted)" strokeWidth="2" />
              <path d="M20 20l-3-3" stroke="var(--mb-text-muted)" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search doctors by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mb-input"
              style={{ flex: 1, minWidth: 0, padding: '10px 10px', border: 'none', background: 'transparent', color: 'var(--mb-text)' }}
            />
          </div>

          <div className="mb-listing-auth">
            <ThemeToggle compact />
            {token && user ? (
              <>
                <button
                  onClick={handleGoToDashboard}
                  className="mb-listing-auth-btn"
                  style={{
                    border: 'none',
                    background: 'var(--mb-accent)',
                    fontWeight: 600,
                    color: 'var(--mb-accent-fg)',
                  }}
                >
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="mb-listing-auth-btn"
                  style={{
                    border: '1.5px solid var(--mb-border)',
                    background: 'transparent',
                    fontWeight: 500,
                    color: 'var(--mb-text-secondary)',
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('login')} className="mb-listing-auth-btn" style={{ border: '1.5px solid var(--mb-border)', background: 'transparent', fontWeight: 500, color: 'var(--mb-text-secondary)' }}>Login</button>
                <button onClick={() => navigate('register')} className="mb-listing-auth-btn" style={{ border: 'none', background: 'var(--mb-accent)', fontWeight: 600, color: 'var(--mb-accent-fg)' }}>Register</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mb-page-main">
        {/* Heading */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 4px', letterSpacing: '-0.3px' }}>Find a Doctor</h1>
          <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: 0 }}>{doctors.length} verified practitioners available</p>
        </div>

        {/* Specialty chips */}
        <div className="mb-listing-chips">
          {specialties.map((s) => (
            <button
              key={s}
              onClick={() => setActiveSpecialty(s)}
              style={{
                padding: '8px 16px',
                borderRadius: 20,
                border: `1.5px solid ${activeSpecialty === s ? 'var(--mb-accent)' : 'var(--mb-border)'}`,
                background: activeSpecialty === s ? 'var(--mb-primary-soft)' : 'var(--mb-surface)',
                color: activeSpecialty === s ? 'var(--mb-accent)' : 'var(--mb-text-muted)',
                fontSize: 13,
                fontWeight: activeSpecialty === s ? 600 : 400,
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
                transition: 'all 0.15s',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)' }}>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="mb-select"
              style={{ width: 'auto', padding: '7px 12px', cursor: 'pointer' }}
            >
              <option value="rating">Top Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="fee-low">Fee: Low to High</option>
              <option value="fee-high">Fee: High to Low</option>
            </select>
          </div>

          <div style={{ fontSize: 13, color: 'var(--mb-text-muted)' }}>
            Showing {doctors.length} doctors
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--mb-text-muted)' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>Searching schedule registries...</div>
          </div>
        ) : sortedDoctors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--mb-text-muted)' }}>
            <svg width="48" height="48" fill="none" viewBox="0 0 24 24" style={{ margin: '0 auto 16px', display: 'block' }}>
              <circle cx="11" cy="11" r="7" stroke="var(--mb-border)" strokeWidth="2" />
              <path d="M20 20l-3-3" stroke="var(--mb-border)" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, color: 'var(--mb-text-secondary)', margin: '0 0 8px' }}>No doctors found</p>
            <p style={{ fontSize: 14, margin: 0 }}>Try adjusting your search filters</p>
          </div>
        ) : (
          /* Doctor grid */
          <div className="mb-listing-grid">
            {sortedDoctors.map((doc) => (
              <div
                key={doc.userId}
                style={{
                  background: 'var(--mb-surface)',
                  borderRadius: 14,
                  border: '1px solid var(--mb-border)',
                  overflow: 'hidden',
                  boxShadow: 'var(--mb-shadow-sm)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => navigate('doctor-detail', { doctorId: doc.userId })}
                onMouseOver={(e) => {
                  e.currentTarget.style.boxShadow = 'var(--mb-shadow-md)'
                  e.currentTarget.style.transform = 'translateY(-3px)'
                  e.currentTarget.style.borderColor = 'var(--mb-accent)'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.boxShadow = 'var(--mb-shadow-sm)'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.borderColor = 'var(--mb-border)'
                }}
              >
                <div style={{ display: 'flex', gap: 0, padding: '20px 20px 0' }}>
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    {doc.photoUrl ? (
                      <img
                        src={doc.photoUrl}
                        alt={doc.name}
                        className="mb-listing-avatar"
                      />
                    ) : (
                      <div className="mb-listing-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                        👨‍⚕️
                      </div>
                    )}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 3,
                        right: 3,
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: (doc.availableSlots && doc.availableSlots.some(s => !s.isBooked)) ? 'var(--mb-success)' : 'var(--mb-text-muted)',
                        border: '2px solid var(--mb-surface)',
                      }}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0, paddingLeft: 14 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 3px' }}>{doc.name}</h3>
                    <p style={{ fontSize: 13, color: 'var(--mb-accent)', fontWeight: 500, margin: '0 0 6px' }}>{doc.specialization}</p>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11, background: 'var(--mb-surface-2)', color: 'var(--mb-text-secondary)', padding: '2px 8px', borderRadius: 4, fontWeight: 500 }}>
                        {doc.experience} yrs exp
                      </span>
                      <span style={{ fontSize: 11, background: (doc.availableSlots && doc.availableSlots.some(s => !s.isBooked)) ? 'var(--mb-badge-completed-bg)' : 'var(--mb-surface-2)', color: (doc.availableSlots && doc.availableSlots.some(s => !s.isBooked)) ? 'var(--mb-badge-completed-text)' : 'var(--mb-text-muted)', padding: '2px 8px', borderRadius: 4, fontWeight: 500 }}>
                        {(doc.availableSlots && doc.availableSlots.some(s => !s.isBooked)) ? 'Slots Open' : 'Fully Booked'}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="var(--mb-text-muted)" />
                    </svg>
                    <span style={{ fontSize: 12, color: 'var(--mb-text-muted)', wordBreak: 'break-word' }}>{doc.clinicAddress || 'Clinic Address'}</span>
                  </div>
                  <StarRating rating={doc.rating} />
                </div>

                <div style={{ padding: '14px 20px', borderTop: '1px solid var(--mb-border-soft)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--mb-text)', fontFamily: 'var(--font-display)' }}>${doc.consultationFee}</span>
                    <span style={{ fontSize: 12, color: 'var(--mb-text-muted)', marginLeft: 3 }}>/visit</span>
                  </div>
                  <button
                    style={{
                      padding: '9px 20px',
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
                    Book Consult
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
