import { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'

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

const statusConfig: Record<Status, { label: string; bg: string; color: string; dot: string }> = {
  PENDING: { label: 'Pending Approval', bg: '#FEF3C7', color: '#92400E', dot: '#F59E0B' },
  CONFIRMED: { label: 'Confirmed', bg: '#DBEAFE', color: '#1E40AF', dot: '#2F6FED' },
  COMPLETED: { label: 'Completed', bg: '#D1FAE5', color: '#065F46', dot: '#10B981' },
  CANCELLED: { label: 'Cancelled', bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444' },
  REJECTED: { label: 'Rejected', bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444' },
}

function StatusBadge({ status }: { status: Status }) {
  const cfg = statusConfig[status] || statusConfig.PENDING
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 12px',
        borderRadius: 20,
        background: cfg.bg,
        color: cfg.color,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  )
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
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, #2F6FED, #1E56C8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'User'}</div>
            <div style={{ fontSize: 12, color: '#64748B' }}>Patient Account</div>
          </div>
        </div>
      }
      mobileHeaderAction={
        <button
          onClick={() => navigate('doctors')}
          style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: '#2F6FED', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", whiteSpace: 'nowrap' }}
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
            background: 'linear-gradient(135deg, #2F6FED, #1E56C8)',
            color: '#fff',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: "'Inter', sans-serif",
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            boxShadow: '0 2px 8px rgba(47,111,237,0.3)',
          }}
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/></svg>
          Book New Appointment
        </button>
      }
    >
        {activePage === 'appointments' && (
          <div>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.3px' }}>My Appointments</h1>
                <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>Manage and track your healthcare visits</p>
              </div>
            </div>

            {/* Summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
              {[
                { label: 'Total Visits', val: counts.all, bg: '#F8FAFC', color: '#0F172A', border: '#E2E8F0' },
                { label: 'Pending Approval', val: counts.pending, bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
                { label: 'Confirmed', val: counts.confirmed, bg: '#DBEAFE', color: '#1E40AF', border: '#BFDBFE' },
                { label: 'Completed Visits', val: counts.completed, bg: '#D1FAE5', color: '#065F46', border: '#A7F3D0' },
              ].map((card) => (
                <div key={card.label} style={{ background: card.bg, border: `1px solid ${card.border}`, borderRadius: 12, padding: '16px 20px' }}>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: 28, fontWeight: 700, color: card.color }}>{card.val}</div>
                  <div style={{ fontSize: 13, color: card.color, opacity: 0.8, fontWeight: 500 }}>{card.label}</div>
                </div>
              ))}
            </div>

            {/* Filter tabs */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 20, background: '#F1F5F9', borderRadius: 10, padding: 4, width: 'fit-content' }}>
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
                    background: activeTab === tab.key ? '#fff' : 'transparent',
                    color: activeTab === tab.key ? '#0F172A' : '#64748B',
                    fontSize: 13,
                    fontWeight: activeTab === tab.key ? 600 : 400,
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif",
                    boxShadow: activeTab === tab.key ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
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
              <div style={{ textAlign: 'center', padding: '40px 24px', color: '#64748B' }}>
                <span style={{ fontSize: 14 }}>Retrieving your appointment history logs...</span>
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 24px', background: '#fff', borderRadius: 14, border: '1px solid #E2E8F0' }}>
                <svg width="48" height="48" fill="none" viewBox="0 0 24 24" style={{ margin: '0 auto 16px', display: 'block' }}>
                  <rect x="3" y="4" width="18" height="17" rx="3" stroke="#CBD5E1" strokeWidth="2"/>
                  <path d="M3 9h18M8 2v4M16 2v4" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 16, fontWeight: 600, color: '#475569', margin: '0 0 8px' }}>No appointments</p>
                <p style={{ fontSize: 14, color: '#94A3B8', margin: '0 0 20px' }}>No appointments found under the selected category.</p>
                <button onClick={() => navigate('doctors')} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: '#2F6FED', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>
                  Book Appointment
                </button>
              </div>
            ) : (
              /* Appointment cards */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {filtered.map((apt) => (
                  <div
                    key={apt.id}
                    style={{
                      background: '#fff',
                      borderRadius: 14,
                      border: '1px solid #E2E8F0',
                      padding: '20px 24px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ width: 56, height: 56, borderRadius: 12, background: '#EBF1FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
                      👨‍⚕️
                    </div>

                    <div style={{ flex: 1, minWidth: 180 }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 2, fontFamily: "'Poppins', sans-serif" }}>{apt.doctorName}</div>
                      <div style={{ fontSize: 13, color: '#2F6FED', fontWeight: 500, marginBottom: 6 }}>{apt.doctorSpecialization}</div>
                      <div style={{ fontSize: 13, color: '#64748B' }}>"{apt.reason}"</div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 140 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="13" height="13" fill="none" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3" stroke="#94A3B8" strokeWidth="2"/><path d="M3 9h18" stroke="#94A3B8" strokeWidth="2"/></svg>
                        <span style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>{apt.date}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="13" height="13" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="#94A3B8" strokeWidth="2"/><path d="M12 7v5l3 3" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round"/></svg>
                        <span style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>{apt.timeSlot}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                      <StatusBadge status={apt.status} />
                      <div style={{ display: 'flex', gap: 8 }}>
                        {(apt.status === 'PENDING' || apt.status === 'CONFIRMED') && (
                          <button
                            onClick={() => cancelAppointment(apt.id)}
                            style={{ padding: '7px 16px', borderRadius: 8, border: '1.5px solid #FCA5A5', background: '#FFF5F5', color: '#EF4444', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
                            onMouseOver={(e) => { e.currentTarget.style.background = '#FEE2E2' }}
                            onMouseOut={(e) => { e.currentTarget.style.background = '#FFF5F5' }}
                          >
                            Cancel
                          </button>
                        )}
                        {apt.status === 'COMPLETED' && (
                          <button
                            onClick={() => navigate('doctors')}
                            style={{ padding: '7px 16px', borderRadius: 8, border: '1.5px solid #A7F3D0', background: '#D1FAE5', color: '#065F46', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
                          >
                            Rebook
                          </button>
                        )}
                      </div>
                    </div>

                    {apt.notes && (
                      <div style={{ width: '100%', marginTop: 14, padding: 14, background: '#F8FAFC', borderRadius: 8, borderLeft: '4px solid #2F6FED', fontSize: 13 }}>
                        <strong style={{ display: 'block', color: '#0F172A', marginBottom: 4 }}>Prescription Notes:</strong>
                        <p style={{ color: '#475569', whiteSpace: 'pre-line', margin: 0 }}>{apt.notes}</p>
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
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: '0 0 28px', letterSpacing: '-0.3px' }}>My Profile</h1>
            <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', padding: '28px', maxWidth: 640 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid #E2E8F0' }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #2F6FED, #1E56C8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#fff' }}>
                  {initials}
                </div>
                <div>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: 20, fontWeight: 700, color: '#0F172A' }}>{user?.name || 'User'}</div>
                  <div style={{ fontSize: 14, color: '#64748B' }}>Patient Account · Registered User</div>
                </div>
              </div>

              {[
                { label: 'Full Name', val: user?.name || 'N/A' },
                { label: 'Email Address', val: user?.email || 'N/A' },
                { label: 'Phone Number', val: user?.phone || 'N/A' },
                { label: 'Registered On', val: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A' },
              ].map((field) => (
                <div key={field.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #F1F5F9' }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#64748B', width: 160 }}>{field.label}</span>
                  <span style={{ fontSize: 14, color: '#0F172A', fontWeight: 500 }}>{field.val}</span>
                </div>
              ))}
            </div>
          </div>
        )}
    </DashboardLayout>
  )
}
