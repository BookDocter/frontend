import { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'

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
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{rating ? rating.toFixed(1) : '5.0'}</span>
      <span style={{ fontSize: 12, color: '#94A3B8' }}>(Verified)</span>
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
    <div style={{ minHeight: '100vh', background: '#F8FAFC' }}>
      {/* Top bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E2E8F0', padding: '0 24px', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('landing')}>
            <div style={{ width: 32, height: 32, background: '#2F6FED', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </div>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 18, color: '#0F172A' }}>MediBook</span>
          </div>

          {/* Search */}
          <div style={{ flex: 1, maxWidth: 480, display: 'flex', alignItems: 'center', gap: 0, background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '0 12px', overflow: 'hidden' }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" stroke="#94A3B8" strokeWidth="2" />
              <path d="M20 20l-3-3" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search doctors by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, padding: '10px 10px', border: 'none', outline: 'none', fontSize: 14, background: 'transparent', fontFamily: "'Inter', sans-serif", color: '#0F172A' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {token && user ? (
              <>
                <button
                  onClick={handleGoToDashboard}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#2F6FED',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#fff',
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif"
                  }}
                >
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 8,
                    border: '1.5px solid #E2E8F0',
                    background: 'transparent',
                    fontSize: 14,
                    fontWeight: 500,
                    color: '#475569',
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif"
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('login')} style={{ padding: '8px 18px', borderRadius: 8, border: '1.5px solid #E2E8F0', background: 'transparent', fontSize: 14, fontWeight: 500, color: '#475569', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Login</button>
                <button onClick={() => navigate('register')} style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: '#2F6FED', fontSize: 14, fontWeight: 600, color: '#fff', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Register</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 120px' }}>
        {/* Heading */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 28, fontWeight: 700, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.3px' }}>Find a Doctor</h1>
          <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>{doctors.length} verified practitioners available</p>
        </div>

        {/* Specialty chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {specialties.map((s) => (
            <button
              key={s}
              onClick={() => setActiveSpecialty(s)}
              style={{
                padding: '8px 16px',
                borderRadius: 20,
                border: `1.5px solid ${activeSpecialty === s ? '#2F6FED' : '#E2E8F0'}`,
                background: activeSpecialty === s ? '#EBF1FD' : '#fff',
                color: activeSpecialty === s ? '#2F6FED' : '#64748B',
                fontSize: 13,
                fontWeight: activeSpecialty === s ? 600 : 400,
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
                transition: 'all 0.15s',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#475569' }}>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 13, color: '#0F172A', background: '#fff', outline: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
            >
              <option value="rating">Top Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="fee-low">Fee: Low to High</option>
              <option value="fee-high">Fee: High to Low</option>
            </select>
          </div>

          <div style={{ marginLeft: 'auto', fontSize: 13, color: '#94A3B8' }}>
            Showing {doctors.length} doctors
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#64748B' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>Searching schedule registries...</div>
          </div>
        ) : sortedDoctors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#94A3B8' }}>
            <svg width="48" height="48" fill="none" viewBox="0 0 24 24" style={{ margin: '0 auto 16px', display: 'block' }}>
              <circle cx="11" cy="11" r="7" stroke="#CBD5E1" strokeWidth="2" />
              <path d="M20 20l-3-3" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 600, color: '#475569', margin: '0 0 8px' }}>No doctors found</p>
            <p style={{ fontSize: 14, margin: 0 }}>Try adjusting your search filters</p>
          </div>
        ) : (
          /* Doctor grid */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {sortedDoctors.map((doc) => (
              <div
                key={doc.userId}
                style={{
                  background: '#fff',
                  borderRadius: 14,
                  border: '1px solid #E2E8F0',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => navigate('doctor-detail', { doctorId: doc.userId })}
                onMouseOver={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08), 0 16px 40px rgba(47,111,237,0.08)'
                  e.currentTarget.style.transform = 'translateY(-3px)'
                  e.currentTarget.style.borderColor = '#BFDBFE'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.borderColor = '#E2E8F0'
                }}
              >
                <div style={{ display: 'flex', gap: 0, padding: '20px 20px 0' }}>
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    {doc.photoUrl ? (
                      <img
                        src={doc.photoUrl}
                        alt={doc.name}
                        style={{ width: 80, height: 80, borderRadius: 14, objectFit: 'cover', display: 'block', background: '#EBF1FD' }}
                      />
                    ) : (
                      <div style={{ width: 80, height: 80, borderRadius: 14, background: '#EBF1FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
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
                        background: (doc.availableSlots && doc.availableSlots.some(s => !s.isBooked)) ? '#10B981' : '#94A3B8',
                        border: '2px solid #fff',
                      }}
                    />
                  </div>
                  <div style={{ flex: 1, paddingLeft: 16 }}>
                    <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 15, fontWeight: 700, color: '#0F172A', margin: '0 0 3px' }}>{doc.name}</h3>
                    <p style={{ fontSize: 13, color: '#2F6FED', fontWeight: 500, margin: '0 0 6px' }}>{doc.specialization}</p>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11, background: '#F1F5F9', color: '#475569', padding: '2px 8px', borderRadius: 4, fontWeight: 500 }}>
                        {doc.experience} yrs exp
                      </span>
                      <span style={{ fontSize: 11, background: (doc.availableSlots && doc.availableSlots.some(s => !s.isBooked)) ? '#D1FAE5' : '#F1F5F9', color: (doc.availableSlots && doc.availableSlots.some(s => !s.isBooked)) ? '#065F46' : '#64748B', padding: '2px 8px', borderRadius: 4, fontWeight: 500 }}>
                        {(doc.availableSlots && doc.availableSlots.some(s => !s.isBooked)) ? 'Slots Open' : 'Fully Booked'}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#94A3B8" />
                    </svg>
                    <span style={{ fontSize: 12, color: '#64748B' }}>{doc.clinicAddress || 'Clinic Address'}</span>
                  </div>
                  <StarRating rating={doc.rating} />
                </div>

                <div style={{ padding: '14px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: 20, fontWeight: 700, color: '#0F172A', fontFamily: "'Poppins', sans-serif" }}>${doc.consultationFee}</span>
                    <span style={{ fontSize: 12, color: '#94A3B8', marginLeft: 3 }}>/visit</span>
                  </div>
                  <button
                    style={{
                      padding: '9px 20px',
                      borderRadius: 8,
                      border: 'none',
                      background: '#2F6FED',
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: "'Inter', sans-serif",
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
