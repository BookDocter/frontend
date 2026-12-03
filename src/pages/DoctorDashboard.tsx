import React, { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth, Slot } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import StatusBadge from '../components/StatusBadge'
import ModalDialog from '../components/ModalDialog'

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
            <img src={user.profile.photoUrl} alt={user.name} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', background: 'var(--mb-primary-soft)', flexShrink: 0 }} />
          ) : (
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--mb-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>👨‍⚕️</div>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--mb-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Doctor'}</div>
            <div style={{ fontSize: 12, color: user?.profile?.isApproved ? 'var(--mb-success)' : 'var(--mb-warning)', fontWeight: 500 }}>
              {user?.profile?.isApproved ? '● Active Partner' : '● Awaiting Approval'}
            </div>
          </div>
        </div>
      }
      mobileHeaderAction={
        activeNav !== 'slots' ? (
          <button
            type="button"
            onClick={() => setActiveNav('slots')}
            style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', color: 'var(--mb-accent-fg)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}
          >
            + Add Slot
          </button>
        ) : null
      }
    >
        {/* TAB 1: Appointments Log */}
        {activeNav === 'appointments' && (
          <div>
            <div className="mb-page-header">
              <div>
                <h1 className="mb-page-title">Appointments Log</h1>
                <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: 0 }}>Manage and coordinate patient consultations</p>
              </div>

              {/* Filters */}
              <div className="mb-filter-group">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="mb-select"
                  style={{ flex: '1 1 150px', minWidth: 0, width: 'auto', cursor: 'pointer' }}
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
                  className="mb-input"
                  style={{ flex: '1 1 150px', minWidth: 0, width: 'auto' }}
                />
                {(statusFilter || dateFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('')
                      setDateFilter('')
                    }}
                    style={{ padding: '8px 14px', borderRadius: 8, border: '1.5px solid var(--mb-border)', background: 'var(--mb-surface)', color: 'var(--mb-text-secondary)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="mb-stats-3">
              {[
                { label: 'Pending Bookings', val: counts.pending, bg: 'var(--mb-stat-warn-bg)', color: 'var(--mb-stat-warn-text)', border: 'var(--mb-stat-warn-border)' },
                { label: 'Confirmed Schedule', val: counts.confirmed, bg: 'var(--mb-stat-info-bg)', color: 'var(--mb-stat-info-text)', border: 'var(--mb-stat-info-border)' },
                { label: 'Completed Diagnosis', val: counts.completed, bg: 'var(--mb-stat-ok-bg)', color: 'var(--mb-stat-ok-text)', border: 'var(--mb-stat-ok-border)' },
              ].map((card) => (
                <div key={card.label} style={{ background: card.bg, border: `1px solid ${card.border}`, borderRadius: 12, padding: '16px 20px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: card.color }}>{card.val}</div>
                  <div style={{ fontSize: 13, color: card.color, opacity: 0.85, fontWeight: 500 }}>{card.label}</div>
                </div>
              ))}
            </div>

            {/* Table */}
            <div style={{ background: 'var(--mb-surface)', borderRadius: 14, border: '1px solid var(--mb-border)', overflow: 'hidden', boxShadow: 'var(--mb-shadow-sm)' }}>
              <div className="mb-panel-header">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'var(--mb-text)', margin: 0 }}>Consultation Records</h3>
                <span style={{ fontSize: 12, color: 'var(--mb-text-muted)', fontWeight: 500 }}>{appointments.length} record{appointments.length === 1 ? '' : 's'}</span>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px 24px', color: 'var(--mb-text-muted)' }}>
                  <span style={{ fontSize: 14 }}>Retrieving appointment records...</span>
                </div>
              ) : appointments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--mb-text-muted)' }}>
                  <p style={{ margin: 0 }}>No consultations scheduled matching the filters.</p>
                </div>
              ) : (
                <>
                <div className="mb-cards-mobile">
                  {appointments.map((apt) => (
                    <div
                      key={apt.id}
                      style={{ border: '1px solid var(--mb-border)', borderRadius: 12, padding: 14, background: 'var(--mb-surface-2)', display: 'flex', flexDirection: 'column', gap: 10 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--mb-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--mb-accent)', flexShrink: 0 }}>
                            {apt.patientName.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--mb-text)' }}>{apt.patientName}</div>
                            <div style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>{apt.patientPhone || 'N/A'}</div>
                          </div>
                        </div>
                        <StatusBadge status={apt.status} compact />
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--mb-text-secondary)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <span>📅 {apt.date}</span>
                        <span>🕒 {apt.timeSlot}</span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--mb-text-muted)', wordBreak: 'break-word' }}>
                        <strong style={{ color: 'var(--mb-text)' }}>Reason:</strong> {apt.reason}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 8, borderTop: '1px solid var(--mb-border)' }}>
                        {apt.status === 'PENDING' && (
                          <>
                            <button onClick={() => handleUpdateStatus(apt.id, 'CONFIRMED')} style={{ flex: 1, minHeight: 38, padding: '8px 12px', borderRadius: 6, border: '1px solid var(--mb-stat-ok-border)', background: 'var(--mb-stat-ok-bg)', color: 'var(--mb-stat-ok-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Confirm</button>
                            <button onClick={() => handleUpdateStatus(apt.id, 'REJECTED')} style={{ flex: 1, minHeight: 38, padding: '8px 12px', borderRadius: 6, border: '1px solid var(--mb-danger-soft-border)', background: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Reject</button>
                          </>
                        )}
                        {apt.status === 'CONFIRMED' && (
                          <>
                            <button onClick={() => openCompleteModal(apt.id)} style={{ flex: 1, minHeight: 38, padding: '8px 12px', borderRadius: 6, border: '1px solid var(--mb-stat-info-border)', background: 'var(--mb-stat-info-bg)', color: 'var(--mb-stat-info-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Complete</button>
                            <button onClick={() => handleUpdateStatus(apt.id, 'CANCELLED')} style={{ flex: 1, minHeight: 38, padding: '8px 12px', borderRadius: 6, border: '1px solid var(--mb-danger-soft-border)', background: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Cancel</button>
                          </>
                        )}
                        {(apt.status === 'CANCELLED' || apt.status === 'REJECTED' || apt.status === 'COMPLETED') && (
                          <button onClick={() => handleDeleteAppointment(apt.id)} style={{ minHeight: 36, padding: '7px 12px', borderRadius: 6, border: '1.5px solid var(--mb-danger-soft-border)', background: 'var(--mb-danger-soft-bg)', color: 'var(--mb-danger)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Delete Log</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mb-table-desktop mb-table-scroll">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--mb-surface-2)' }}>
                        {['Patient', 'Phone', 'Date', 'Time Slot', 'Reason', 'Status', 'Actions'].map((h) => (
                          <th key={h} style={{ padding: '12px 20px', fontSize: 12, fontWeight: 600, color: 'var(--mb-text-muted)', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap', borderBottom: '1px solid var(--mb-border)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((apt, idx) => (
                        <tr
                          key={apt.id}
                          style={{ borderBottom: idx < appointments.length - 1 ? '1px solid var(--mb-border-soft)' : 'none' }}
                          onMouseOver={(e) => { e.currentTarget.style.background = 'var(--mb-row-hover)' }}
                          onMouseOut={(e) => { e.currentTarget.style.background = 'transparent' }}
                        >
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--mb-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--mb-accent)', flexShrink: 0 }}>
                                {apt.patientName.split(' ').map((n) => n[0]).join('')}
                              </div>
                              <div>
                                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--mb-text)' }}>{apt.patientName}</div>
                                <div style={{ fontSize: 11, color: 'var(--mb-text-muted)' }}>Patient ID: {apt.patientId}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: 'var(--mb-text-secondary)' }}>{apt.patientPhone || 'N/A'}</td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: 'var(--mb-text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>{apt.date}</td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: 'var(--mb-text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>{apt.timeSlot}</td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: 'var(--mb-text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{apt.reason}</td>
                          <td style={{ padding: '16px 20px' }}><StatusBadge status={apt.status} compact /></td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              {apt.status === 'PENDING' && (
                                <>
                                  <button onClick={() => handleUpdateStatus(apt.id, 'CONFIRMED')} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--mb-stat-ok-border)', background: 'var(--mb-stat-ok-bg)', color: 'var(--mb-stat-ok-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Confirm</button>
                                  <button onClick={() => handleUpdateStatus(apt.id, 'REJECTED')} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--mb-danger-soft-border)', background: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Reject</button>
                                </>
                              )}
                              {apt.status === 'CONFIRMED' && (
                                <>
                                  <button onClick={() => openCompleteModal(apt.id)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--mb-stat-info-border)', background: 'var(--mb-stat-info-bg)', color: 'var(--mb-stat-info-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Complete</button>
                                  <button onClick={() => handleUpdateStatus(apt.id, 'CANCELLED')} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--mb-danger-soft-border)', background: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Cancel</button>
                                </>
                              )}
                              {(apt.status === 'CANCELLED' || apt.status === 'REJECTED' || apt.status === 'COMPLETED') && (
                                <button
                                  onClick={() => handleDeleteAppointment(apt.id)}
                                  style={{ padding: '6px 12px', borderRadius: 6, border: '1.5px solid var(--mb-danger-soft-border)', background: 'var(--mb-danger-soft-bg)', color: 'var(--mb-danger)', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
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
            <div className="mb-page-header">
              <div>
                <h1 className="mb-page-title">Manage Availability</h1>
                <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: 0 }}>Publish available dates and times for patients to schedule consultations</p>
              </div>
            </div>

            <div className="mb-slots-grid">
              {/* Current Published Slots */}
              <div className="mb-panel-card">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'var(--mb-text)', margin: '0 0 6px' }}>Published Time Slots</h3>
                <p style={{ fontSize: 13, color: 'var(--mb-text-muted)', margin: '0 0 20px' }}>Remove any slot currently published on your calendar</p>
                <div className="mb-slots-list">
                  {slotsList.map((slot) => {
                    const isBooked = slot.isBooked || slot.booked
                    return (
                      <div
                        key={slot.slotId}
                        className="mb-slot-chip"
                        style={{
                          background: isBooked ? 'var(--mb-surface-2)' : 'var(--mb-primary-soft)',
                          border: isBooked ? '1.5px solid var(--mb-border)' : '1.5px solid var(--mb-primary-soft-border)',
                          color: isBooked ? 'var(--mb-text-muted)' : 'var(--mb-accent)',
                        }}
                      >
                        <div style={{ minWidth: 0, lineHeight: 1.4 }}>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>{slot.date}</div>
                          <div style={{ fontSize: 12, opacity: 0.9 }}>{slot.time}</div>
                        </div>
                        {isBooked ? (
                          <span style={{ fontSize: 11, color: 'var(--mb-success)', fontWeight: 700, whiteSpace: 'nowrap' }}>Booked</span>
                        ) : (
                          <button
                            type="button"
                            className="mb-slot-delete-btn"
                            aria-label={`Remove slot on ${slot.date} at ${slot.time}`}
                            onClick={() => handleDeleteSlot(slot.slotId)}
                          >
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
                              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
                {slotsList.length === 0 && (
                  <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', fontStyle: 'italic', margin: 0 }}>No availability slots published yet.</p>
                )}
              </div>

              {/* Add New Slot form */}
              <form onSubmit={handleAddSlot} className="mb-panel-card mb-slots-form">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'var(--mb-text)', margin: '0 0 16px' }}>Add Available Slot</h3>
                
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Date</label>
                  <input
                    type="date"
                    value={newSlotDate}
                    onChange={(e) => setNewSlotDate(e.target.value)}
                    className="mb-input"
                    required
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Time Interval</label>
                  <select
                    value={newSlotTime}
                    onChange={(e) => setNewSlotTime(e.target.value)}
                    className="mb-select"
                    style={{ cursor: 'pointer' }}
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
                    minHeight: 44,
                    padding: '11px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--mb-accent)',
                    color: 'var(--mb-accent-fg)',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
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
            <div className="mb-page-header">
              <h1 className="mb-page-title" style={{ margin: 0 }}>Practice Credentials</h1>
              <button
                type="button"
                onClick={() => setEditingProfile(!editingProfile)}
                className="mb-btn-mobile-full"
                style={{ padding: '9px 20px', minHeight: 40, borderRadius: 8, border: '1.5px solid var(--mb-border)', background: 'var(--mb-surface)', fontSize: 13, fontWeight: 600, color: 'var(--mb-text-secondary)', cursor: 'pointer', fontFamily: 'var(--font-body)', display: 'inline-flex', alignItems: 'center' }}
              >
                {editingProfile ? 'Cancel' : 'Edit Credentials'}
              </button>
            </div>

            {editingProfile ? (
              <form onSubmit={handleSaveProfile} className="mb-profile-card">
                <div className="mb-form-2col">
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Specialization</label>
                    <select
                      value={profileForm.specialization}
                      onChange={(e) => setProfileForm({ ...profileForm, specialization: e.target.value })}
                      className="mb-select"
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
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Qualifications</label>
                    <input
                      type="text"
                      value={profileForm.qualification}
                      onChange={(e) => setProfileForm({ ...profileForm, qualification: e.target.value })}
                      placeholder="e.g. MBBS, MD, FACC"
                      className="mb-input"
                      required
                    />
                  </div>
                </div>

                <div className="mb-form-2col">
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Experience (Years)</label>
                    <input
                      type="number"
                      value={profileForm.experience}
                      onChange={(e) => setProfileForm({ ...profileForm, experience: parseInt(e.target.value) || 0 })}
                      className="mb-input"
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Consultation Fee ($)</label>
                    <input
                      type="number"
                      value={profileForm.consultationFee}
                      onChange={(e) => setProfileForm({ ...profileForm, consultationFee: parseFloat(e.target.value) || 0 })}
                      className="mb-input"
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Clinic Address</label>
                  <input
                    type="text"
                    value={profileForm.clinicAddress}
                    onChange={(e) => setProfileForm({ ...profileForm, clinicAddress: e.target.value })}
                    className="mb-input"
                    required
                  />
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Biography Details</label>
                  <textarea
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    rows={4}
                    className="mb-textarea"
                    style={{ resize: 'none' }}
                    required
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Photo URL</label>
                  <input
                    type="url"
                    value={profileForm.photoUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, photoUrl: e.target.value })}
                    placeholder="https://example.com/pic.jpg"
                    className="mb-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="mb-btn-mobile-full"
                  style={{ padding: '12px 24px', minHeight: 44, borderRadius: 8, border: 'none', background: 'var(--mb-accent)', color: 'var(--mb-accent-fg)', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                >
                  {savingProfile ? 'Saving...' : 'Save Profile Update'}
                </button>
              </form>
            ) : (
              <div className="mb-profile-card">
                <div className="mb-profile-header">
                  {user?.profile?.photoUrl ? (
                    <img src={user.profile.photoUrl} alt={user.name} style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', background: 'var(--mb-primary-soft)' }} />
                  ) : (
                    <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--mb-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>👨‍⚕️</div>
                  )}
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--mb-text)' }}>{user?.name}</div>
                    <div style={{ fontSize: 14, color: 'var(--mb-accent)', fontWeight: 500 }}>{user?.profile?.specialization} · {user?.profile?.qualification || 'MBBS, MD'}</div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: user?.profile?.isApproved ? 'var(--mb-badge-completed-text)' : 'var(--mb-badge-pending-text)', background: user?.profile?.isApproved ? 'var(--mb-badge-completed-bg)' : 'var(--mb-badge-pending-bg)', padding: '3px 10px', borderRadius: 20, marginTop: 6, fontWeight: 500 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: user?.profile?.isApproved ? 'var(--mb-success)' : 'var(--mb-warning)' }} />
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
                  <div key={f.label} className="mb-profile-row">
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--mb-text-muted)', minWidth: 130, flexShrink: 0 }}>{f.label}</span>
                    <span className="mb-profile-value">{f.val}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      {/* Modal for consultation notes */}
      {noteAppointmentId && (
        <ModalDialog maxWidth={500} onClose={() => setNoteAppointmentId(null)}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--mb-text)', marginBottom: 8 }}>Diagnosis & Consultation Notes</h3>
            <p style={{ fontSize: 13, color: 'var(--mb-text-muted)', marginBottom: 20 }}>
              Provide diagnostic summary, prescription detail, and next steps. This notes card will be sent to the patient's record index.
            </p>

            <form onSubmit={handleCompleteConsult}>
              <div style={{ marginBottom: 20 }}>
                <textarea
                  placeholder="Enter medical descriptions, prescriptions, or advice..."
                  value={consultNotes}
                  onChange={(e) => setConsultNotes(e.target.value)}
                  className="mb-textarea"
                  style={{
                    padding: '12px 14px',
                    minHeight: 140,
                    resize: 'vertical',
                  }}
                  required
                />
              </div>

              <div className="mb-modal-actions">
                <button
                  type="button"
                  onClick={() => setNoteAppointmentId(null)}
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
                  style={{
                    padding: '10px 24px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--mb-success)',
                    color: 'var(--mb-accent-fg)',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)'
                  }}
                >
                  Complete Consultation
                </button>
              </div>
            </form>
        </ModalDialog>
      )}
    </DashboardLayout>
  )
}
