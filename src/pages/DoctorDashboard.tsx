import React, { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth, Slot } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import StatusBadge from '../components/StatusBadge'

interface Props {
  navigate: (p: Page) => void
}

type ApptStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'REJECTED'

interface AppointmentDto {
  id: string
  patientId: string
  patientName: string
  patientPhone: string
  doctorId: string
  doctorName: string
  doctorSpecialization: string
  date: string
  timeSlot: string
  reason: string
  status: ApptStatus
  notes: string
  createdAt: string
  updatedAt: string
}

export default function DoctorDashboard({ navigate }: Props) {
  const { user, logout, showToast, setUser } = useAuth()
  
  const [activeNav, setActiveNav] = useState<'appointments' | 'slots' | 'profile'>('appointments')
  const [appointments, setAppointments] = useState<AppointmentDto[]>([])
  const [loading, setLoading] = useState(true)

  // Filters for appointments
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  // Slot states
  const [newSlotDate, setNewSlotDate] = useState('')
  const [newSlotTime, setNewSlotTime] = useState('09:00 AM - 09:30 AM')
  const [addingSlot, setAddingSlot] = useState(false)

  // Complete consult modal state
  const [noteAppointmentId, setNoteAppointmentId] = useState<string | null>(null)
  const [consultNotes, setConsultNotes] = useState('')

  // Profile Edit State
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    specialization: 'General Medicine',
    qualification: '',
    experience: 0,
    consultationFee: 0,
    clinicAddress: '',
    bio: '',
    photoUrl: ''
  })
  const [savingProfile, setSavingProfile] = useState(false)

  // Initialize profile values
  useEffect(() => {
    if (user?.profile) {
      setProfileForm({
        specialization: user.profile.specialization || 'General Medicine',
        qualification: user.profile.qualification || '',
        experience: user.profile.experience || 0,
        consultationFee: user.profile.consultationFee || 0,
        clinicAddress: user.profile.clinicAddress || '',
        bio: user.profile.bio || '',
        photoUrl: user.profile.photoUrl || ''
      })
    }
  }, [user])

  // Fetch appointments
  const fetchAppointments = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (statusFilter) params.status = statusFilter
      if (dateFilter) params.date = dateFilter
      const res = await API.get('/api/doctor/appointments', { params })
      setAppointments(res.data)
    } catch (err) {
      console.error(err)
      showToast('Failed to load appointments log.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeNav === 'appointments') {
      fetchAppointments()
    }
  }, [activeNav, statusFilter, dateFilter])

  const refetchProfile = async () => {
    try {
      const res = await API.get('/api/auth/me')
      setUser(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleUpdateStatus = async (id: string, newStatus: ApptStatus) => {
    try {
      await API.put(`/api/doctor/appointments/${id}/status`, {
        status: newStatus,
        notes: ''
      })
      showToast(`Appointment status changed to ${newStatus.toLowerCase()}.`)
      fetchAppointments()
      refetchProfile()
    } catch (err) {
      console.error(err)
      showToast('Failed to update appointment status.', 'error')
    }
  }

  const openCompleteModal = (id: string) => {
    setNoteAppointmentId(id)
    setConsultNotes('')
  }

  const handleCompleteConsult = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!consultNotes.trim() || !noteAppointmentId) return

    try {
      await API.put(`/api/doctor/appointments/${noteAppointmentId}/status`, {
        status: 'COMPLETED',
        notes: consultNotes
      })
      showToast('Consultation completed successfully.')
      setNoteAppointmentId(null)
      fetchAppointments()
      refetchProfile()
    } catch (err) {
      console.error(err)
      showToast('Failed to complete consultation.', 'error')
    }
  }

  const handleDeleteAppointment = async (id: string) => {
    if (!window.confirm('Delete this appointment record from log?')) return
    try {
      await API.delete(`/api/doctor/appointments/${id}`)
      showToast('Appointment record removed.')
      fetchAppointments()
      refetchProfile()
    } catch (err) {
      console.error(err)
      showToast('Failed to delete appointment.', 'error')
    }
  }

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSlotDate) {
      showToast('Please select a date.', 'error')
      return
    }
    setAddingSlot(true)
    try {
      const res = await API.post('/api/doctor/slots', {
        date: newSlotDate,
        time: newSlotTime
      })
      showToast('Availability slot published.')
      setUser((prev) => prev ? { ...prev, profile: res.data } : null)
      setNewSlotDate('')
    } catch (err) {
      console.error(err)
      showToast('Failed to add slot.', 'error')
    } finally {
      setAddingSlot(false)
    }
  }

  const handleDeleteSlot = async (slotId: string) => {
    try {
      const res = await API.delete(`/api/doctor/slots/${slotId}`)
      showToast('Availability slot removed.')
      setUser((prev) => prev ? { ...prev, profile: res.data } : null)
    } catch (err) {
      console.error(err)
      showToast('Failed to remove slot.', 'error')
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const res = await API.put('/api/doctor/profile', profileForm)
      showToast('Profile credentials saved.')
      setUser((prev) => prev ? { ...prev, profile: res.data } : null)
      setEditingProfile(false)
    } catch (err) {
      console.error(err)
      showToast('Failed to save profile details.', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('landing')
  }

  const counts = {
    pending: appointments.filter((a) => a.status === 'PENDING').length,
    confirmed: appointments.filter((a) => a.status === 'CONFIRMED').length,
    completed: appointments.filter((a) => a.status === 'COMPLETED').length,
  }

  const navItems = [
    { id: 'appointments', label: 'Appointments Log', icon: <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3" stroke="currentColor" strokeWidth="2"/><path d="M3 9h18M8 2v4M16 2v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>, badge: counts.pending },
    { id: 'slots', label: 'Manage Availability', icon: <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"/><path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>, badge: 0 },
    { id: 'profile', label: 'Practice Profile', icon: <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>, badge: 0 },
  ]

  const slotsList: Slot[] = user?.profile?.availableSlots || []

  return (
    <DashboardLayout
      onLogoClick={() => navigate('landing')}
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={(id) => setActiveNav(id as 'appointments' | 'slots' | 'profile')}
      onLogout={handleLogout}
      userSlot={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user?.profile?.photoUrl ? (
            <img src={user.profile.photoUrl} alt={user.name} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', background: '#EBF1FD', flexShrink: 0 }} />
          ) : (
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#EBF1FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>👨‍⚕️</div>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Doctor'}</div>
            <div style={{ fontSize: 12, color: user?.profile?.isApproved ? '#10B981' : '#F59E0B', fontWeight: 500 }}>
              {user?.profile?.isApproved ? '● Active Partner' : '● Awaiting Approval'}
            </div>
          </div>
        </div>
      }
    >
        {/* TAB 1: Appointments Log */}
        {activeNav === 'appointments' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.3px' }}>Appointments Log</h1>
                <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>Manage and coordinate patient consultations</p>
              </div>

              {/* Filters */}
              <div className="mb-filter-group">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{ flex: '1 1 140px', padding: '8px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 13, color: '#475569', background: '#fff', outline: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="REJECTED">Rejected</option>
                </select>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  style={{ flex: '1 1 140px', padding: '7px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 13, color: '#475569', background: '#fff', outline: 'none', fontFamily: "'Inter', sans-serif" }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="mb-stats-3">
              {[
                { label: 'Pending Bookings', val: counts.pending, bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
                { label: 'Confirmed Schedule', val: counts.confirmed, bg: '#DBEAFE', color: '#1E40AF', border: '#BFDBFE' },
                { label: 'Completed Diagnosis', val: counts.completed, bg: '#D1FAE5', color: '#065F46', border: '#A7F3D0' },
              ].map((card) => (
                <div key={card.label} style={{ background: card.bg, border: `1px solid ${card.border}`, borderRadius: 12, padding: '16px 20px' }}>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: 28, fontWeight: 700, color: card.color }}>{card.val}</div>
                  <div style={{ fontSize: 13, color: card.color, opacity: 0.8, fontWeight: 500 }}>{card.label}</div>
                </div>
              ))}
            </div>

            {/* Table */}
            <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #E2E8F0' }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 16, fontWeight: 600, color: '#0F172A', margin: 0 }}>Consultation Records</h3>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px 24px', color: '#64748B' }}>
                  <span style={{ fontSize: 14 }}>Retrieving appointment records...</span>
                </div>
              ) : appointments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 24px', color: '#94A3B8' }}>
                  <p style={{ margin: 0 }}>No consultations scheduled matching the filters.</p>
                </div>
              ) : (
                <>
                <div className="mb-cards-mobile">
                  {appointments.map((apt) => (
                    <div
                      key={apt.id}
                      style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 14, background: '#fff', display: 'flex', flexDirection: 'column', gap: 10 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#EBF1FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#2F6FED', flexShrink: 0 }}>
                            {apt.patientName.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{apt.patientName}</div>
                            <div style={{ fontSize: 12, color: '#64748B' }}>{apt.patientPhone || 'N/A'}</div>
                          </div>
                        </div>
                        <StatusBadge status={apt.status} compact />
                      </div>
                      <div style={{ fontSize: 13, color: '#475569', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <span>📅 {apt.date}</span>
                        <span>🕒 {apt.timeSlot}</span>
                      </div>
                      <div style={{ fontSize: 13, color: '#64748B', wordBreak: 'break-word' }}>
                        <strong style={{ color: '#0F172A' }}>Reason:</strong> {apt.reason}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid #F1F5F9' }}>
                        {apt.status === 'PENDING' && (
                          <>
                            <button onClick={() => handleUpdateStatus(apt.id, 'CONFIRMED')} style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: 'none', background: '#D1FAE5', color: '#065F46', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Confirm</button>
                            <button onClick={() => handleUpdateStatus(apt.id, 'REJECTED')} style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: 'none', background: '#FEE2E2', color: '#991B1B', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Reject</button>
                          </>
                        )}
                        {apt.status === 'CONFIRMED' && (
                          <>
                            <button onClick={() => openCompleteModal(apt.id)} style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: 'none', background: '#DBEAFE', color: '#1E40AF', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Complete</button>
                            <button onClick={() => handleUpdateStatus(apt.id, 'CANCELLED')} style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: 'none', background: '#FEE2E2', color: '#991B1B', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Cancel</button>
                          </>
                        )}
                        {(apt.status === 'CANCELLED' || apt.status === 'REJECTED' || apt.status === 'COMPLETED') && (
                          <button onClick={() => handleDeleteAppointment(apt.id)} style={{ padding: '7px 12px', borderRadius: 6, border: '1.5px solid #FEE2E2', background: '#FFF5F5', color: '#EF4444', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Delete Log</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mb-table-desktop mb-table-scroll">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC' }}>
                        {['Patient', 'Phone', 'Date', 'Time Slot', 'Reason', 'Status', 'Actions'].map((h) => (
                          <th key={h} style={{ padding: '12px 20px', fontSize: 12, fontWeight: 600, color: '#64748B', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap', borderBottom: '1px solid #E2E8F0' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((apt, idx) => (
                        <tr
                          key={apt.id}
                          style={{ borderBottom: idx < appointments.length - 1 ? '1px solid #F1F5F9' : 'none' }}
                          onMouseOver={(e) => { e.currentTarget.style.background = '#FAFAFA' }}
                          onMouseOut={(e) => { e.currentTarget.style.background = 'transparent' }}
                        >
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#EBF1FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#2F6FED', flexShrink: 0 }}>
                                {apt.patientName.split(' ').map((n) => n[0]).join('')}
                              </div>
                              <div>
                                <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{apt.patientName}</div>
                                <div style={{ fontSize: 11, color: '#94A3B8' }}>Patient ID: {apt.patientId}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: '#475569' }}>{apt.patientPhone || 'N/A'}</td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: '#475569', fontWeight: 500, whiteSpace: 'nowrap' }}>{apt.date}</td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: '#475569', fontWeight: 500, whiteSpace: 'nowrap' }}>{apt.timeSlot}</td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: '#64748B', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{apt.reason}</td>
                          <td style={{ padding: '16px 20px' }}><StatusBadge status={apt.status} compact /></td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              {apt.status === 'PENDING' && (
                                <>
                                  <button onClick={() => handleUpdateStatus(apt.id, 'CONFIRMED')} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#D1FAE5', color: '#065F46', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Confirm</button>
                                  <button onClick={() => handleUpdateStatus(apt.id, 'REJECTED')} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#FEE2E2', color: '#991B1B', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Reject</button>
                                </>
                              )}
                              {apt.status === 'CONFIRMED' && (
                                <>
                                  <button onClick={() => openCompleteModal(apt.id)} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#DBEAFE', color: '#1E40AF', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Complete</button>
                                  <button onClick={() => handleUpdateStatus(apt.id, 'CANCELLED')} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#FEE2E2', color: '#991B1B', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Cancel</button>
                                </>
                              )}
                              {(apt.status === 'CANCELLED' || apt.status === 'REJECTED' || apt.status === 'COMPLETED') && (
                                <button
                                  onClick={() => handleDeleteAppointment(apt.id)}
                                  style={{ padding: '6px 12px', borderRadius: 6, border: '1.5px solid #FEE2E2', background: '#FFF5F5', color: '#EF4444', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
                                >
                                  Delete Log
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Manage Availability */}
        {activeNav === 'slots' && (
          <div>
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: '0 0 8px', letterSpacing: '-0.3px' }}>Manage Availability</h1>
            <p style={{ fontSize: 14, color: '#64748B', margin: '0 0 28px' }}>Publish available dates and times for patients to schedule consultations</p>

            <div className="mb-slots-grid">
              {/* Current Published Slots */}
              <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 16, fontWeight: 600, color: '#0F172A', margin: '0 0 6px' }}>Published Time Slots</h3>
                <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 20px' }}>Remove any slot currently published on your calendar</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {slotsList.map((slot) => {
                    const isBooked = slot.isBooked || slot.booked
                    return (
                      <div
                        key={slot.slotId}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 14px',
                          borderRadius: 24,
                          maxWidth: '100%',
                          flexWrap: 'wrap',
                          background: isBooked ? '#F1F5F9' : '#EBF1FD',
                          border: isBooked ? '1.5px solid #CBD5E1' : '1.5px solid #BFDBFE',
                          fontSize: 13,
                          fontWeight: 500,
                          color: isBooked ? '#64748B' : '#2F6FED',
                        }}
                      >
                        <strong>{slot.date}</strong> | {slot.time}
                        {isBooked ? (
                          <span style={{ fontSize: 11, color: '#10B981', fontWeight: 700 }}>(Booked)</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteSlot(slot.slotId)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#93C5FD', padding: 0, display: 'flex', alignItems: 'center' }}
                            onMouseOver={(e) => { e.currentTarget.style.color = '#EF4444' }}
                            onMouseOut={(e) => { e.currentTarget.style.color = '#93C5FD' }}
                          >
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
                              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )
                  })}
                  {slotsList.length === 0 && (
                    <p style={{ fontSize: 14, color: '#94A3B8', fontStyle: 'italic' }}>No availability slots published yet.</p>
                  )}
                </div>
              </div>

              {/* Add New Slot form */}
              <form onSubmit={handleAddSlot} style={{ background: '#fff', borderRadius: 14, border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', height: 'fit-content' }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 16, fontWeight: 600, color: '#0F172A', margin: '0 0 16px' }}>Add Available Slot</h3>
                
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Date</label>
                  <input
                    type="date"
                    value={newSlotDate}
                    onChange={(e) => setNewSlotDate(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, fontFamily: "'Inter', sans-serif", outline: 'none', boxSizing: 'border-box' }}
                    required
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Time Interval</label>
                  <select
                    value={newSlotTime}
                    onChange={(e) => setNewSlotTime(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, fontFamily: "'Inter', sans-serif", outline: 'none', boxSizing: 'border-box', cursor: 'pointer' }}
                  >
                    <option value="09:00 AM - 09:30 AM">09:00 AM - 09:30 AM</option>
                    <option value="09:30 AM - 10:00 AM">09:30 AM - 10:00 AM</option>
                    <option value="10:00 AM - 10:30 AM">10:00 AM - 10:30 AM</option>
                    <option value="10:30 AM - 11:00 AM">10:30 AM - 11:00 AM</option>
                    <option value="11:00 AM - 11:30 AM">11:00 AM - 11:30 AM</option>
                    <option value="11:30 AM - 12:00 PM">11:30 AM - 12:00 PM</option>
                    <option value="02:00 PM - 02:30 PM">02:00 PM - 02:30 PM</option>
                    <option value="02:30 PM - 03:00 PM">02:30 PM - 03:00 PM</option>
                    <option value="03:00 PM - 03:30 PM">03:00 PM - 03:30 PM</option>
                    <option value="03:30 PM - 04:00 PM">03:30 PM - 04:00 PM</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={addingSlot}
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#2F6FED',
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif",
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
                  {addingSlot ? 'Adding...' : 'Publish Slot'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: Edit Profile */}
        {activeNav === 'profile' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: 0, letterSpacing: '-0.3px' }}>Practice Credentials</h1>
              <button
                type="button"
                onClick={() => setEditingProfile(!editingProfile)}
                style={{ padding: '9px 20px', borderRadius: 8, border: '1.5px solid #E2E8F0', background: '#fff', fontSize: 13, fontWeight: 600, color: '#475569', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
              >
                {editingProfile ? 'Cancel' : 'Edit Credentials'}
              </button>
            </div>

            {editingProfile ? (
              <form onSubmit={handleSaveProfile} style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', padding: 28, maxWidth: 640 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Specialization</label>
                    <select
                      value={profileForm.specialization}
                      onChange={(e) => setProfileForm({ ...profileForm, specialization: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, outline: 'none' }}
                    >
                      <option value="General Medicine">General Medicine</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Psychiatry">Psychiatry</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Qualifications</label>
                    <input
                      type="text"
                      value={profileForm.qualification}
                      onChange={(e) => setProfileForm({ ...profileForm, qualification: e.target.value })}
                      placeholder="e.g. MBBS, MD, FACC"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Experience (Years)</label>
                    <input
                      type="number"
                      value={profileForm.experience}
                      onChange={(e) => setProfileForm({ ...profileForm, experience: parseInt(e.target.value) || 0 })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Consultation Fee ($)</label>
                    <input
                      type="number"
                      value={profileForm.consultationFee}
                      onChange={(e) => setProfileForm({ ...profileForm, consultationFee: parseFloat(e.target.value) || 0 })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Clinic Address</label>
                  <input
                    type="text"
                    value={profileForm.clinicAddress}
                    onChange={(e) => setProfileForm({ ...profileForm, clinicAddress: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    required
                  />
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Biography Details</label>
                  <textarea
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    rows={4}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, outline: 'none', boxSizing: 'border-box', resize: 'none' }}
                    required
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Photo URL</label>
                  <input
                    type="url"
                    value={profileForm.photoUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, photoUrl: e.target.value })}
                    placeholder="https://example.com/pic.jpg"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #E2E8F0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  style={{ padding: '11px 24px', borderRadius: 8, border: 'none', background: '#2F6FED', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
                >
                  {savingProfile ? 'Saving...' : 'Save Profile Update'}
                </button>
              </form>
            ) : (
              <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', padding: '28px', maxWidth: 640 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid #E2E8F0' }}>
                  {user?.profile?.photoUrl ? (
                    <img src={user.profile.photoUrl} alt={user.name} style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', background: '#EBF1FD' }} />
                  ) : (
                    <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#EBF1FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>👨‍⚕️</div>
                  )}
                  <div>
                    <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: 20, fontWeight: 700, color: '#0F172A' }}>{user?.name}</div>
                    <div style={{ fontSize: 14, color: '#2F6FED', fontWeight: 500 }}>{user?.profile?.specialization} · {user?.profile?.qualification || 'MBBS, MD'}</div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: user?.profile?.isApproved ? '#065F46' : '#92400E', background: user?.profile?.isApproved ? '#D1FAE5' : '#FEF3C7', padding: '3px 10px', borderRadius: 20, marginTop: 6, fontWeight: 500 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: user?.profile?.isApproved ? '#10B981' : '#F59E0B' }} />
                      {user?.profile?.isApproved ? 'Verified & Live' : 'Pending Verification Review'}
                    </div>
                  </div>
                </div>
                {[
                  { label: 'Registered Email', val: user?.email },
                  { label: 'Specialization', val: user?.profile?.specialization || 'N/A' },
                  { label: 'Experience Years', val: `${user?.profile?.experience || 0} Years` },
                  { label: 'Consultation Fee', val: `$${user?.profile?.consultationFee || 0}` },
                  { label: 'Clinic Address', val: user?.profile?.clinicAddress || 'N/A' },
                  { label: 'Phone', val: user?.phone || 'N/A' },
                  { label: 'Bio / About', val: user?.profile?.bio || 'N/A' },
                ].map((f) => (
                  <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '14px 0', borderBottom: '1px solid #F1F5F9' }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#64748B', width: 160, flexShrink: 0 }}>{f.label}</span>
                    <span style={{ fontSize: 14, color: '#0F172A', fontWeight: 500, textAlign: 'right', wordBreak: 'break-word' }}>{f.val}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      {/* Modal for consultation notes */}
      {noteAppointmentId && (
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
              maxWidth: 500,
              padding: 32,
              border: '1px solid #E2E8F0',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
            }}
          >
            <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Diagnosis & Consultation Notes</h3>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20 }}>
              Provide diagnostic summary, prescription detail, and next steps. This notes card will be sent to the patient's record index.
            </p>

            <form onSubmit={handleCompleteConsult}>
              <div style={{ marginBottom: 20 }}>
                <textarea
                  placeholder="Enter medical descriptions, prescriptions, or advice..."
                  value={consultNotes}
                  onChange={(e) => setConsultNotes(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 8,
                    border: '1.5px solid #E2E8F0',
                    outline: 'none',
                    fontSize: 14,
                    fontFamily: "'Inter', sans-serif",
                    color: '#0F172A',
                    minHeight: 150,
                    resize: 'none',
                    boxSizing: 'border-box'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setNoteAppointmentId(null)}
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
                  style={{
                    padding: '10px 24px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#10B981',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif"
                  }}
                >
                  Complete Consultation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
