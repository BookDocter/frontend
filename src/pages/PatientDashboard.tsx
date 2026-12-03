import { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import StatusBadge from '../components/StatusBadge'

interface Props {
  navigate: (p: Page, params?: { doctorId?: string }) => void
}

type Status = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'REJECTED'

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
  status: Status
  notes: string
  createdAt: string
  updatedAt: string
}

export default function PatientDashboard({ navigate }: Props) {
  const { user, logout, showToast } = useAuth()
  const [appointments, setAppointments] = useState<AppointmentDto[]>([])
  const [loading, setLoading] = useState(true)
  
  const [activeTab, setActiveTab] = useState<'all' | 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'>('all')
  const [activePage, setActivePage] = useState<'appointments' | 'profile'>('appointments')

  const fetchAppointments = async () => {
    setLoading(true)
    try {
      const res = await API.get('/api/appointments/my')
      setAppointments(res.data)
    } catch (err) {
      console.error(err)
      showToast('Failed to load appointments history.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const cancelAppointment = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return

    try {
      await API.put(`/api/appointments/${id}/cancel`)
      showToast('Appointment cancelled successfully.')
      fetchAppointments()
    } catch (err: any) {
      console.error(err)
      const msg = err.response?.data?.message || 'Failed to cancel appointment.'
      showToast(msg, 'error')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('landing')
  }

  // Filter logic
  const filtered = activeTab === 'all' 
    ? appointments 
    : appointments.filter((a) => {
        if (activeTab === 'CANCELLED') {
          return a.status === 'CANCELLED' || a.status === 'REJECTED'
        }
        return a.status === activeTab
      })

  const counts = {
    all: appointments.length,
    pending: appointments.filter((a) => a.status === 'PENDING').length,
    confirmed: appointments.filter((a) => a.status === 'CONFIRMED').length,
    completed: appointments.filter((a) => a.status === 'COMPLETED').length,
    cancelled: appointments.filter((a) => a.status === 'CANCELLED' || a.status === 'REJECTED').length,
  }

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'US'

  const navItems = [
    {
      id: 'appointments',
      label: 'My Appointments',
      icon: <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3" stroke="currentColor" strokeWidth="2"/><path d="M3 9h18M8 2v4M16 2v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
      badge: counts.pending,
    },
    {
      id: 'profile',
      label: 'My Profile',
      icon: <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
    },
  ]

  return (
    <DashboardLayout
      onLogoClick={() => navigate('landing')}
      navItems={navItems}
      activeNav={activePage}
      onSelectNav={(id) => setActivePage(id as 'appointments' | 'profile')}
      onLogout={handleLogout}
      userSlot={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--mb-accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: 'var(--mb-accent-fg)', flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--mb-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'User'}</div>
            <div style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>Patient Account</div>
          </div>
        </div>
      }
      mobileHeaderAction={
        <button
          onClick={() => navigate('doctors')}
          style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', color: 'var(--mb-accent-fg)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}
        >
          + Book
        </button>
      }
      sidebarFooter={
        <button
          onClick={() => navigate('doctors')}
          style={{
            width: '100%',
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
            boxShadow: 'var(--mb-shadow-sm)',
          }}
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round"/></svg>
          Book New Appointment
        </button>
      }
    >
        {activePage === 'appointments' && (
          <div>
            {/* Header */}
            <div className="mb-page-header">
              <div>
                <h1 className="mb-page-title">My Appointments</h1>
                <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: 0 }}>Manage and track your healthcare visits</p>
              </div>
            </div>

            {/* Summary cards */}
            <div className="mb-stats-4">
              {[
                { label: 'Total Visits', val: counts.all, bg: 'var(--mb-stat-all-bg)', color: 'var(--mb-stat-all-text)', border: 'var(--mb-stat-all-border)' },
                { label: 'Pending Approval', val: counts.pending, bg: 'var(--mb-stat-warn-bg)', color: 'var(--mb-stat-warn-text)', border: 'var(--mb-stat-warn-border)' },
                { label: 'Confirmed', val: counts.confirmed, bg: 'var(--mb-stat-info-bg)', color: 'var(--mb-stat-info-text)', border: 'var(--mb-stat-info-border)' },
                { label: 'Completed Visits', val: counts.completed, bg: 'var(--mb-stat-ok-bg)', color: 'var(--mb-stat-ok-text)', border: 'var(--mb-stat-ok-border)' },
              ].map((card) => (
                <div key={card.label} style={{ background: card.bg, border: `1px solid ${card.border}`, borderRadius: 12, padding: '16px 20px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: card.color }}>{card.val}</div>
                  <div style={{ fontSize: 13, color: card.color, opacity: 0.85, fontWeight: 500 }}>{card.label}</div>
                </div>
              ))}
            </div>

            {/* Filter tabs */}
            <div className="mb-tabs-scroll">
              {([
                { key: 'all', label: 'All' },
                { key: 'PENDING', label: 'Pending' },
                { key: 'CONFIRMED', label: 'Confirmed' },
                { key: 'COMPLETED', label: 'Completed' },
                { key: 'CANCELLED', label: 'Cancelled' }
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    padding: '7px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: activeTab === tab.key ? 'var(--mb-surface)' : 'transparent',
                    color: activeTab === tab.key ? 'var(--mb-text)' : 'var(--mb-text-muted)',
                    fontSize: 13,
                    fontWeight: activeTab === tab.key ? 600 : 400,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                    boxShadow: activeTab === tab.key ? 'var(--mb-shadow-sm)' : 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  {tab.label}
                  <span style={{ marginLeft: 6, fontSize: 11, opacity: 0.7 }}>
                    ({tab.key === 'all' ? counts.all : counts[tab.key.toLowerCase() as keyof typeof counts]})
                  </span>
                </button>
              ))}
            </div>

            {/* Loading */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px 24px', color: 'var(--mb-text-muted)' }}>
                <span style={{ fontSize: 14 }}>Retrieving your appointment history logs...</span>
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 24px', background: 'var(--mb-surface)', borderRadius: 14, border: '1px solid var(--mb-border)' }}>
                <svg width="48" height="48" fill="none" viewBox="0 0 24 24" style={{ margin: '0 auto 16px', display: 'block' }}>
                  <rect x="3" y="4" width="18" height="17" rx="3" stroke="var(--mb-border)" strokeWidth="2"/>
                  <path d="M3 9h18M8 2v4M16 2v4" stroke="var(--mb-border)" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'var(--mb-text-secondary)', margin: '0 0 8px' }}>No appointments</p>
                <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: '0 0 20px' }}>No appointments found under the selected category.</p>
                <button onClick={() => navigate('doctors')} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', color: 'var(--mb-accent-fg)', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
                  Book Appointment
                </button>
              </div>
            ) : (
              /* Appointment cards */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {filtered.map((apt) => (
                  <div key={apt.id} className="mb-appt-card">
                    <div style={{ width: 56, height: 56, borderRadius: 12, background: 'var(--mb-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
                      👨‍⚕️
                    </div>

                    <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--mb-text)', marginBottom: 2, fontFamily: 'var(--font-display)' }}>{apt.doctorName}</div>
                      <div style={{ fontSize: 13, color: 'var(--mb-accent)', fontWeight: 500, marginBottom: 6 }}>{apt.doctorSpecialization}</div>
                      <div style={{ fontSize: 13, color: 'var(--mb-text-muted)' }}>"{apt.reason}"</div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 140 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="13" height="13" fill="none" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3" stroke="var(--mb-text-muted)" strokeWidth="2"/><path d="M3 9h18" stroke="var(--mb-text-muted)" strokeWidth="2"/></svg>
                        <span style={{ fontSize: 13, color: 'var(--mb-text-secondary)', fontWeight: 500 }}>{apt.date}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="13" height="13" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="var(--mb-text-muted)" strokeWidth="2"/><path d="M12 7v5l3 3" stroke="var(--mb-text-muted)" strokeWidth="2" strokeLinecap="round"/></svg>
                        <span style={{ fontSize: 13, color: 'var(--mb-text-secondary)', fontWeight: 500 }}>{apt.timeSlot}</span>
                      </div>
                    </div>

                    <div className="mb-appt-actions">
                      <StatusBadge status={apt.status} />
                      <div style={{ display: 'flex', gap: 8 }}>
                        {(apt.status === 'PENDING' || apt.status === 'CONFIRMED') && (
                          <button
                            onClick={() => cancelAppointment(apt.id)}
                            style={{ minHeight: 38, padding: '7px 16px', borderRadius: 8, border: '1.5px solid var(--mb-danger-soft-border)', background: 'var(--mb-danger-soft-bg)', color: 'var(--mb-danger)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
                            onMouseOver={(e) => { e.currentTarget.style.background = 'var(--mb-danger-soft-hover)' }}
                            onMouseOut={(e) => { e.currentTarget.style.background = 'var(--mb-danger-soft-bg)' }}
                          >
                            Cancel
                          </button>
                        )}
                        {apt.status === 'COMPLETED' && (
                          <button
                            onClick={() => navigate('doctors')}
                            style={{ minHeight: 38, padding: '7px 16px', borderRadius: 8, border: '1.5px solid var(--mb-stat-ok-border)', background: 'var(--mb-stat-ok-bg)', color: 'var(--mb-stat-ok-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
                          >
                            Rebook
                          </button>
                        )}
                      </div>
                    </div>

                    {apt.notes && (
                      <div style={{ width: '100%', marginTop: 14, padding: 14, background: 'var(--mb-surface-2)', borderRadius: 8, borderLeft: '4px solid var(--mb-accent)', fontSize: 13 }}>
                        <strong style={{ display: 'block', color: 'var(--mb-text)', marginBottom: 4 }}>Prescription Notes:</strong>
                        <p style={{ color: 'var(--mb-text-secondary)', whiteSpace: 'pre-line', margin: 0 }}>{apt.notes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activePage === 'profile' && (
          <div>
            <h1 className="mb-page-title" style={{ marginBottom: 24 }}>My Profile</h1>
            <div className="mb-profile-card">
              <div className="mb-profile-header">
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--mb-accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: 'var(--mb-accent-fg)' }}>
                  {initials}
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--mb-text)' }}>{user?.name || 'User'}</div>
                  <div style={{ fontSize: 14, color: 'var(--mb-text-muted)' }}>Patient Account · Registered User</div>
                </div>
              </div>

              {[
                { label: 'Full Name', val: user?.name || 'N/A' },
                { label: 'Email Address', val: user?.email || 'N/A' },
                { label: 'Phone Number', val: user?.phone || 'N/A' },
                { label: 'Registered On', val: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A' },
              ].map((field) => (
                <div key={field.label} className="mb-profile-row">
                  <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--mb-text-muted)', minWidth: 130, flexShrink: 0 }}>{field.label}</span>
                  <span className="mb-profile-value">{field.val}</span>
                </div>
              ))}
            </div>
          </div>
        )}
    </DashboardLayout>
  )
}
