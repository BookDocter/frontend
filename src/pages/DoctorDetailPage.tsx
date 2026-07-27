import { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth, Slot } from '../context/AuthContext'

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
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#F8FAFC', fontFamily: "'Inter', sans-serif" }}>
        <div style={{ color: '#64748B', fontSize: 15 }}>Retrieving schedule options...</div>
      </div>
    )
  }

  if (!doctor) {
    return (
      <div style={{ minHeight: '100vh', background: '#F8FAFC', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <h2 style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A', marginBottom: 12 }}>Doctor Profile Not Found</h2>
        <button onClick={() => navigate('doctors')} style={{ padding: '10px 20px', borderRadius: 8, background: '#2F6FED', color: '#fff', border: 'none', fontWeight: 600, cursor: 'pointer' }}>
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
    <div style={{ minHeight: '100vh', background: '#F8FAFC' }}>
      {/* Navbar */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #E2E8F0', padding: '0 24px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => navigate('doctors')}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#475569', fontSize: 14, fontFamily: "'Inter', sans-serif" }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
              <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back to Doctors
          </button>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('landing')}>
            <div style={{ width: 32, height: 32, background: '#2F6FED', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </div>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 18, color: '#0F172A' }}>MediBook</span>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 120px', display: 'grid', gridTemplateColumns: '1fr 400px', gap: 32, alignItems: 'start' }}>
        {/* Left column: Profile Details */}
        <div>
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px', border: '1px solid #E2E8F0', marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                {doctor.photoUrl ? (
                  <img
                    src={doctor.photoUrl}
                    alt={doctor.name}
                    style={{ width: 140, height: 140, borderRadius: 20, objectFit: 'cover', display: 'block', background: '#EBF1FD' }}
                  />
                ) : (
                  <div style={{ width: 140, height: 140, borderRadius: 20, background: '#EBF1FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem' }}>
                    👨‍⚕️
                  </div>
                )}
                <div style={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)', background: '#D1FAE5', color: '#065F46', fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap', border: '2px solid #fff' }}>
                  ● Available
                </div>
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.3px' }}>{doctor.name}</h1>
                <p style={{ fontSize: 15, color: '#2F6FED', fontWeight: 600, margin: '0 0 12px' }}>{doctor.specialization} · {doctor.qualification || 'MBBS, MD'}</p>

                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 16 }}>
                  {[
                    { icon: '🏅', val: `${doctor.experience} Years`, label: 'Experience' },
                    { icon: '⭐', val: `${doctor.rating ? doctor.rating.toFixed(1) : '5.0'} / 5`, label: 'Rating' },
                    { icon: '💲', val: `$${doctor.consultationFee}`, label: 'Consult Fee' },
                  ].map((stat, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, background: '#F8FAFC', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{stat.icon}</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{stat.val}</div>
                        <div style={{ fontSize: 11, color: '#64748B' }}>{stat.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* About Section */}
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Biography</h3>
            <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, margin: '0 0 20px', whiteSpace: 'pre-line' }}>
              {doctor.bio || 'Dr. ' + doctor.name + ' is a verified specialist in ' + doctor.specialization + ' offering local virtual and in-clinic consultation bookings.'}
            </p>

            <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 16, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Clinic & Practice Address</h3>
            <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>📍 {doctor.clinicAddress || 'Provided upon appointment confirmation.'}</p>
          </div>
        </div>

        {/* Right column: Scheduling */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', position: 'sticky', top: 84 }}>
          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 16 }}>Select Date & Time</h3>
          
          {/* Unique Date Chips */}
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Available Dates</label>
          {availableDates.length === 0 ? (
            <p style={{ fontSize: 13, color: '#F59E0B', fontStyle: 'italic', marginBottom: 20 }}>No consultation slots published by doctor.</p>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 20 }}>
                {availableDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => { setSelectedDate(d); setSelectedSlot(null); }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: `1.5px solid ${selectedDate === d ? '#2F6FED' : '#E2E8F0'}`,
                      background: selectedDate === d ? '#EBF1FD' : '#fff',
                      color: selectedDate === d ? '#2F6FED' : '#64748B',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>

              {/* Time Slots grid for selected date */}
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 10 }}>Select Time Slot</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
                {activeSlots.map((s) => {
                  const isSlotBooked = s.isBooked || s.booked
                  return (
                    <button
                      key={s.slotId}
                      type="button"
                      disabled={isSlotBooked}
                      onClick={() => setSelectedSlot(s)}
                      style={{
                        padding: '10px',
                        borderRadius: 8,
                        border: `1.5px solid ${selectedSlot?.slotId === s.slotId ? '#2F6FED' : '#E2E8F0'}`,
                        background: isSlotBooked ? '#F1F5F9' : (selectedSlot?.slotId === s.slotId ? '#EBF1FD' : '#fff'),
                        color: isSlotBooked ? '#94A3B8' : (selectedSlot?.slotId === s.slotId ? '#2F6FED' : '#0F172A'),
                        fontSize: 13,
                        fontWeight: selectedSlot?.slotId === s.slotId ? 600 : 500,
                        cursor: isSlotBooked ? 'not-allowed' : 'pointer',
                        fontFamily: "'Inter', sans-serif",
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
              background: 'linear-gradient(135deg, #2F6FED, #1E56C8)',
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
              cursor: !selectedSlot ? 'not-allowed' : 'pointer',
              fontFamily: "'Inter', sans-serif",
              boxShadow: selectedSlot ? '0 4px 16px rgba(47,111,237,0.32)' : 'none',
              opacity: !selectedSlot ? 0.6 : 1,
            }}
          >
            Book Appointment
          </button>
        </div>
      </div>

      {/* Booking Form Dialog Modal */}
      {showModal && selectedSlot && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15,23,42,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 24,
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 16,
              width: '100%',
              maxWidth: 480,
              padding: 32,
              border: '1px solid #E2E8F0',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
              animation: 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 20, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Consultation Details</h3>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20 }}>
              You are requesting an appointment with **{doctor.name}** on **{selectedSlot.date}** at **{selectedSlot.time}**.
            </p>

            <form onSubmit={handleConfirm}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Reason for Appointment</label>
                <textarea
                  placeholder="Describe symptoms, medical history, or consultation requirements..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 8,
                    border: '1.5px solid #E2E8F0',
                    outline: 'none',
                    fontSize: 14,
                    fontFamily: "'Inter', sans-serif",
                    color: '#0F172A',
                    minHeight: 120,
                    resize: 'none',
                    boxSizing: 'border-box'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 8,
                    border: '1.5px solid #E2E8F0',
                    background: '#fff',
                    color: '#475569',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif"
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
                    background: '#2F6FED',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    fontFamily: "'Inter', sans-serif"
                  }}
                >
                  {submitting ? 'Submitting...' : 'Confirm Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
