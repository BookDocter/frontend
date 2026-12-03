import { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth, Slot } from '../context/AuthContext'
import ModalDialog from '../components/ModalDialog'
import ThemeToggle from '../components/ThemeToggle'

interface Props {
  navigate: (p: Page) => void
  doctorId: string | null
}

interface DoctorDetailDto {
  id: string
  userId: string
  name: string
  email: string
  phone: string
  specialization: string
  qualification: string
  experience: number
  consultationFee: number
  availableSlots: Slot[]
  clinicAddress: string
  bio: string
  photoUrl: string
  isApproved: boolean
  rating: number
}

export default function DoctorDetailPage({ navigate, doctorId }: Props) {
  const { token, user, showToast } = useAuth()
  const [doctor, setDoctor] = useState<DoctorDetailDto | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Slot selection state
  const [selectedDate, setSelectedDate] = useState<string | null>(null) // date string
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null) // Slot object
  
  const [showModal, setShowModal] = useState(false)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchDoctor = async () => {
    if (!doctorId) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res = await API.get(`/api/doctors/${doctorId}`)
      setDoctor(res.data)
      
      // Auto select the first date if available
      const slots: Slot[] = res.data.availableSlots || []
      const dates = Array.from(new Set(slots.map(s => s.date))).sort()
      if (dates.length > 0) {
        setSelectedDate(dates[0])
      }
    } catch (err) {
      console.error(err)
      showToast('Failed to retrieve doctor schedule details.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDoctor()
  }, [doctorId])

  const handleBook = () => {
    if (!token) {
      showToast('Please login as a patient to book appointments.', 'error')
      navigate('login')
      return
    }
    if (user?.role !== 'PATIENT') {
      showToast('Only patients are authorized to request consult bookings.', 'error')
      return
    }
    if (!selectedSlot) {
      showToast('Please select a time slot.', 'error')
      return
    }
    setShowModal(true)
  }

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSlot || !doctor || !reason.trim()) return

    setSubmitting(true)
    try {
      await API.post('/api/appointments', {
        doctorId: doctor.userId,
        date: selectedSlot.date,
        timeSlot: selectedSlot.time,
        reason: reason
      })
      showToast('Consultation booked successfully! Awaiting approval.')
      setShowModal(false)
      navigate('patient-dashboard')
    } catch (err: any) {
      console.error(err)
      const msg = err.response?.data?.message || 'Failed to submit booking.'
      showToast(msg, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--mb-bg)', fontFamily: "'Inter', sans-serif" }}>
        <div style={{ color: 'var(--mb-text-muted)', fontSize: 15 }}>Retrieving schedule options...</div>
      </div>
    )
  }

  if (!doctor) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--mb-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--mb-text)', marginBottom: 12 }}>Doctor Profile Not Found</h2>
        <button onClick={() => navigate('doctors')} style={{ padding: '10px 20px', borderRadius: 8, background: 'var(--mb-accent)', color: 'var(--mb-accent-fg)', border: 'none', fontWeight: 600, cursor: 'pointer' }}>
          Back to Listing
        </button>
      </div>
    )
  }

  // Group slots by date
  const slots: Slot[] = doctor.availableSlots || []
  const groupedSlots = slots.reduce((acc, slot) => {
    const d = slot.date
    if (!acc[d]) acc[d] = []
    acc[d].push(slot)
    return acc;
  }, {} as Record<string, Slot[]>)

  const availableDates = Object.keys(groupedSlots).sort()
  const activeSlots = selectedDate ? (groupedSlots[selectedDate] || []) : []

  return (
    <div style={{ minHeight: '100vh', background: 'var(--mb-bg)' }}>
      {/* Navbar */}
      <nav className="mb-nav">
        <div className="mb-nav-inner" style={{ height: 64 }}>
          <button
            onClick={() => navigate('doctors')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--mb-surface-2)', border: '1px solid var(--mb-border)', borderRadius: 8, padding: '7px 12px', cursor: 'pointer', color: 'var(--mb-text-secondary)', fontSize: 13, fontWeight: 600, fontFamily: "'Inter', sans-serif" }}
          >
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24">
              <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Doctors</span>
          </button>
          <div className="mb-topbar-right" style={{ gap: 12 }}>
            <ThemeToggle compact />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => navigate('landing')}>
              <div style={{ width: 32, height: 32, background: 'var(--mb-accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" /></svg>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, color: 'var(--mb-text)' }}>MediBook</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="mb-detail-grid">
        {/* Left column: Profile Details */}
        <div>
          <div className="mb-detail-card" style={{ marginBottom: 20 }}>
            <div className="mb-detail-hero-row">
              <div style={{ position: 'relative', flexShrink: 0 }}>
                {doctor.photoUrl ? (
                  <img
                    src={doctor.photoUrl}
                    alt={doctor.name}
                    className="mb-detail-avatar"
                  />
                ) : (
                  <div className="mb-detail-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                    👨‍⚕️
                  </div>
                )}
                <div style={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)', background: 'var(--mb-badge-completed-bg)', color: 'var(--mb-badge-completed-text)', fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap', border: '2px solid var(--mb-surface)' }}>
                  ● Available
                </div>
              </div>
              <div className="mb-detail-hero-info">
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 4vw, 26px)', fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 4px', letterSpacing: '-0.3px' }}>{doctor.name}</h1>
                <p style={{ fontSize: 15, color: 'var(--mb-accent)', fontWeight: 600, margin: '0 0 14px' }}>{doctor.specialization} · {doctor.qualification || 'MBBS, MD'}</p>

                <div className="mb-detail-stats-grid">
                  {[
                    { icon: '🏅', val: `${doctor.experience} Years`, label: 'Experience' },
                    { icon: '⭐', val: `${doctor.rating ? doctor.rating.toFixed(1) : '5.0'} / 5`, label: 'Rating' },
                    { icon: '💲', val: `$${doctor.consultationFee}`, label: 'Consult Fee' },
                  ].map((stat, idx) => (
                    <div key={idx} className="mb-detail-stat-item">
                      <div style={{ width: 34, height: 34, background: 'var(--mb-surface)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>{stat.icon}</div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--mb-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{stat.val}</div>
                        <div style={{ fontSize: 11, color: 'var(--mb-text-muted)' }}>{stat.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* About Section */}
          <div className="mb-detail-card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--mb-text)', marginBottom: 14 }}>Biography</h3>
            <p style={{ fontSize: 14, color: 'var(--mb-text-secondary)', lineHeight: 1.65, margin: '0 0 20px', whiteSpace: 'pre-line' }}>
              {doctor.bio || 'Dr. ' + doctor.name + ' is a verified specialist in ' + doctor.specialization + ' offering local virtual and in-clinic consultation bookings.'}
            </p>

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--mb-text)', marginBottom: 10 }}>Clinic & Practice Address</h3>
            <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: 0 }}>📍 {doctor.clinicAddress || 'Provided upon appointment confirmation.'}</p>
          </div>
        </div>

        {/* Right column: Scheduling */}
        <div id="booking-panel" className="mb-detail-card mb-detail-booking">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16, paddingBottom: 14, borderBottom: '1px solid var(--mb-border)' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--mb-text)', margin: 0 }}>Select Date & Time</h3>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--mb-accent)', whiteSpace: 'nowrap' }}>${doctor.consultationFee}<span style={{ fontSize: 12, fontWeight: 400, color: 'var(--mb-text-muted)' }}>/visit</span></span>
          </div>
          
          {/* Unique Date Chips */}
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--mb-text-secondary)', marginBottom: 8 }}>Available Dates</label>
          {availableDates.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--mb-warning)', fontStyle: 'italic', marginBottom: 20 }}>No consultation slots published by doctor.</p>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: 8, marginBottom: 20 }}>
                {availableDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => { setSelectedDate(d); setSelectedSlot(null); }}
                    style={{
                      padding: '9px 14px',
                      minHeight: 40,
                      borderRadius: 8,
                      border: `1.5px solid ${selectedDate === d ? 'var(--mb-accent)' : 'var(--mb-border)'}`,
                      background: selectedDate === d ? 'var(--mb-primary-soft)' : 'var(--mb-surface-2)',
                      color: selectedDate === d ? 'var(--mb-accent)' : 'var(--mb-text-secondary)',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      fontFamily: 'var(--font-body)',
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>

              {/* Time Slots grid for selected date */}
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--mb-text-secondary)', marginBottom: 10 }}>Select Time Slot</label>
              <div className="mb-slot-grid">
                {activeSlots.map((s) => {
                  const isSlotBooked = s.isBooked || s.booked
                  return (
                    <button
                      key={s.slotId}
                      type="button"
                      disabled={isSlotBooked}
                      onClick={() => setSelectedSlot(s)}
                      style={{
                        padding: '11px 10px',
                        minHeight: 44,
                        borderRadius: 8,
                        border: `1.5px solid ${selectedSlot?.slotId === s.slotId ? 'var(--mb-accent)' : 'var(--mb-border)'}`,
                        background: isSlotBooked ? 'var(--mb-surface-3)' : (selectedSlot?.slotId === s.slotId ? 'var(--mb-primary-soft)' : 'var(--mb-surface-2)'),
                        color: isSlotBooked ? 'var(--mb-text-subtle)' : (selectedSlot?.slotId === s.slotId ? 'var(--mb-accent)' : 'var(--mb-text)'),
                        fontSize: 13,
                        fontWeight: selectedSlot?.slotId === s.slotId ? 600 : 500,
                        cursor: isSlotBooked ? 'not-allowed' : 'pointer',
                        fontFamily: 'var(--font-body)',
                        textDecoration: isSlotBooked ? 'line-through' : 'none',
                        transition: 'all 0.15s'
                      }}
                    >
                      {s.time}
                    </button>
                  )
                })}
              </div>
            </>
          )}

          <button
            onClick={handleBook}
            disabled={!selectedSlot}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: 10,
              border: 'none',
              background: 'var(--mb-accent)',
              color: 'var(--mb-accent-fg)',
              fontSize: 15,
              fontWeight: 700,
              cursor: !selectedSlot ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-body)',
              boxShadow: selectedSlot ? 'var(--mb-shadow-sm)' : 'none',
              opacity: !selectedSlot ? 0.5 : 1,
            }}
          >
            Book Appointment
          </button>
        </div>
      </div>

      {/* Mobile Sticky Bottom Quick-Book Bar */}
      <div className="mb-mobile-book-bar">
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>
            {selectedSlot ? `${selectedSlot.date} · ${selectedSlot.time}` : 'Consultation Fee'}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--mb-text)' }}>
            ${doctor.consultationFee}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (selectedSlot) {
              handleBook()
            } else {
              document.getElementById('booking-panel')?.scrollIntoView({ behavior: 'smooth' })
            }
          }}
          style={{
            padding: '12px 20px',
            minHeight: 44,
            borderRadius: 10,
            border: 'none',
            background: 'var(--mb-accent)',
            color: 'var(--mb-accent-fg)',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontFamily: 'var(--font-body)',
          }}
        >
          {selectedSlot ? 'Book Selected Slot' : 'Choose Time Slot'}
        </button>
      </div>

      {/* Booking Form Dialog Modal */}
      {showModal && selectedSlot && (
        <ModalDialog maxWidth={480} onClose={() => setShowModal(false)}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--mb-text)', marginBottom: 8 }}>Consultation Details</h3>
            <p style={{ fontSize: 13, color: 'var(--mb-text-muted)', marginBottom: 20 }}>
              You are requesting an appointment with <strong>{doctor.name}</strong> on <strong>{selectedSlot.date}</strong> at <strong>{selectedSlot.time}</strong>.
            </p>

            <form onSubmit={handleConfirm}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Reason for Appointment</label>
                <textarea
                  placeholder="Describe symptoms, medical history, or consultation requirements..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mb-textarea"
                  style={{
                    padding: '12px 14px',
                    minHeight: 120,
                    resize: 'vertical',
                  }}
                  required
                />
              </div>

              <div className="mb-modal-actions">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 8,
                    border: '1.5px solid var(--mb-border)',
                    background: 'var(--mb-surface-2)',
                    color: 'var(--mb-text-secondary)',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: '10px 24px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--mb-accent)',
                    color: 'var(--mb-accent-fg)',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    fontFamily: 'var(--font-body)'
                  }}
                >
                  {submitting ? 'Submitting...' : 'Confirm Request'}
                </button>
              </div>
            </form>
        </ModalDialog>
      )}
    </div>
  )
}
