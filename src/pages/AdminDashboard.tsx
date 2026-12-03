import { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'

interface Props {
  navigate: (p: Page) => void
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
  clinicAddress: string;
  bio: string;
  photoUrl: string;
  isApproved: boolean;
  rating: number;
}

export default function AdminDashboard({ navigate }: Props) {
  const { logout, showToast } = useAuth()
  const [activeNav, setActiveNav] = useState<'overview' | 'approvals' | 'users'>('overview')
  
  // Data lists
  const [pendingRequests, setPendingRequests] = useState<DoctorDto[]>([])
  const [approvedDoctors, setApprovedDoctors] = useState<DoctorDto[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [userSearch, setUserSearch] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'doctor' | 'patient'>('all')

  // Fetch pending applications
  const fetchPending = async () => {
    try {
      const res = await API.get('/api/admin/doctors/pending')
      setPendingRequests(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  // Fetch approved practitioners
  const fetchApproved = async () => {
    try {
      const res = await API.get('/api/doctors')
      setApprovedDoctors(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const loadData = async () => {
    setLoading(true)
    await Promise.all([fetchPending(), fetchApproved()])
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleApprove = async (id: string) => {
    try {
      await API.put(`/api/admin/doctors/${id}/approve`)
      showToast('Doctor credentials approved successfully!')
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Failed to approve doctor.', 'error')
    }
  }

  const handleRemoveDoctor = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this doctor account and profile?')) return
    try {
      await API.delete(`/api/admin/doctors/${id}`)
      showToast('Doctor account and profile deleted.')
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Failed to delete doctor account.', 'error')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('landing')
  }

  // Filtered users: combines approved doctors + pending doctors + mock patient records
  const allDoctorsFormatted = [
    ...approvedDoctors.map(d => ({ id: d.userId, name: d.name, email: d.email, role: 'doctor', isApproved: true, specialty: d.specialization })),
    ...pendingRequests.map(d => ({ id: d.userId, name: d.name, email: d.email, role: 'doctor', isApproved: false, specialty: d.specialization }))
  ]

  // Mock patient entries representing seeded database accounts (testpatient1 to testpatient10)
  const mockPatients = Array.from({ length: 10 }).map((_, i) => ({
    id: `patient-seed-${i + 1}`,
    name: `Patient Test ${i + 1}`,
    email: `testpatient${i + 1}@gmail.com`,
    role: 'patient',
    isApproved: true,
    specialty: undefined
  }))

  const combinedUsers = [...allDoctorsFormatted, ...mockPatients]

  const filteredUsers = combinedUsers.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())
    const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter
    return matchSearch && matchRole
  })

  const pendingCount = pendingRequests.length
  const totalDoctors = approvedDoctors.length + pendingRequests.length

  const navItems = [
    { id: 'overview', label: 'Admin Overview', icon: <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/><rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/><rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/><rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/></svg> },
    { id: 'approvals', label: 'Doctor Approvals', icon: <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"/></svg>, badge: pendingCount },
    { id: 'users', label: 'User Directory', icon: <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/><path d="M1 20c0-4 3.6-7 8-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="19" cy="7" r="3" stroke="currentColor" strokeWidth="2"/><path d="M23 20c0-3.3-2.7-6-4-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
  ]

  const stats = [
    { label: 'Verified Doctors', val: approvedDoctors.length, bg: 'var(--mb-stat-info-bg)', color: 'var(--mb-stat-info-text)', border: 'var(--mb-stat-info-border)' },
    { label: 'Registered Patients', val: 10, bg: 'var(--mb-stat-ok-bg)', color: 'var(--mb-stat-ok-text)', border: 'var(--mb-stat-ok-border)' },
    { label: 'Pending Approvals', val: pendingCount, bg: 'var(--mb-stat-warn-bg)', color: 'var(--mb-stat-warn-text)', border: 'var(--mb-stat-warn-border)' },
    { label: 'Total Partners', val: totalDoctors, bg: 'var(--mb-stat-purple-bg)', color: 'var(--mb-stat-purple-text)', border: 'var(--mb-stat-purple-border)' },
  ]

  return (
    <DashboardLayout
      onLogoClick={() => navigate('landing')}
      navItems={navItems.map((item) => ({ ...item, badgeColor: 'var(--mb-danger)' }))}
      activeNav={activeNav}
      onSelectNav={(id) => setActiveNav(id as 'overview' | 'approvals' | 'users')}
      onLogout={handleLogout}
      userSlot={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--mb-accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'var(--mb-accent-fg)', flexShrink: 0 }}>AD</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--mb-text)' }}>System Admin</div>
            <div style={{ fontSize: 11, background: 'var(--mb-stat-purple-bg)', color: 'var(--mb-stat-purple-text)', border: '1px solid var(--mb-stat-purple-border)', padding: '2px 8px', borderRadius: 20, fontWeight: 600, display: 'inline-block', marginTop: 2 }}>Administrator</div>
          </div>
        </div>
      }
    >
        {/* VIEW 1: Overview */}
        {activeNav === 'overview' && (
          <div>
            <h1 className="mb-page-title" style={{ marginBottom: 24 }}>Administrator Panel</h1>
            <div className="mb-stats-4">
              {stats.map((s) => (
                <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 14, padding: '20px 22px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color: s.color }}>{s.val}</div>
                  <div style={{ fontSize: 13, color: s.color, opacity: 0.85, fontWeight: 500, marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {pendingCount > 0 && (
              <div
                style={{ background: 'var(--mb-alert-warn-bg)', border: '1px solid var(--mb-alert-warn-border)', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', cursor: 'pointer' }}
                onClick={() => setActiveNav('approvals')}
              >
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                  <path d="M12 8v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="var(--mb-warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span style={{ fontSize: 14, color: 'var(--mb-stat-warn-text)', fontWeight: 500 }}>
                  {pendingCount} doctor registration{pendingCount > 1 ? 's' : ''} awaiting credentials review.
                </span>
                <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--mb-warning)', fontWeight: 600 }}>Review →</span>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: Doctor Approvals */}
        {activeNav === 'approvals' && (
          <div>
            <div className="mb-page-header">
              <div>
                <h1 className="mb-page-title">Doctor Registration Approvals</h1>
                <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: 0 }}>{pendingCount} application requests pending</p>
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--mb-text-muted)' }}>Loading registry...</div>
            ) : pendingRequests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 24px', background: 'var(--mb-surface)', borderRadius: 14, border: '1px solid var(--mb-border)', color: 'var(--mb-text-muted)' }}>
                <p style={{ margin: 0 }}>No doctor registrations currently pending review.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {pendingRequests.map((req) => (
                  <div key={req.id} className="mb-appt-card">
                    <div style={{ width: 64, height: 64, borderRadius: 14, background: 'var(--mb-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', flexShrink: 0 }}>
                      👨‍⚕️
                    </div>

                    <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 3px' }}>{req.name}</h3>
                      <p style={{ fontSize: 13, color: 'var(--mb-accent)', fontWeight: 500, margin: '0 0 8px' }}>{req.specialization} · {req.experience} Years exp</p>
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>
                          <strong style={{ color: 'var(--mb-text)' }}>Contact Email:</strong> {req.email}
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>
                          <strong style={{ color: 'var(--mb-text)' }}>Qualifications:</strong> {req.qualification || 'MBBS, MD'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handleApprove(req.userId)}
                        style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid var(--mb-stat-ok-border)', background: 'var(--mb-stat-ok-bg)', color: 'var(--mb-stat-ok-text)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', gap: 6 }}
                      >
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        Approve
                      </button>
                      <button
                        onClick={() => handleRemoveDoctor(req.userId)}
                        style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid var(--mb-danger-soft-border)', background: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', gap: 6 }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: User directory */}
        {activeNav === 'users' && (
          <div>
            <div className="mb-page-header">
              <div>
                <h1 className="mb-page-title">User Management Directory</h1>
                <p style={{ fontSize: 14, color: 'var(--mb-text-muted)', margin: 0 }}>{filteredUsers.length} active registered listings</p>
              </div>
              <div className="mb-filter-group">
                {/* Search */}
                <div style={{ flex: '1 1 200px', minWidth: 0, display: 'flex', alignItems: 'center', gap: 8, background: 'var(--mb-surface)', border: '1.5px solid var(--mb-border)', borderRadius: 8, padding: '0 12px' }}>
                  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="7" stroke="var(--mb-text-muted)" strokeWidth="2"/><path d="M20 20l-3-3" stroke="var(--mb-text-muted)" strokeWidth="2" strokeLinecap="round"/></svg>
                  <input
                    type="text"
                    placeholder="Search users by name..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="mb-input"
                    style={{ padding: '9px 0', border: 'none', background: 'transparent' }}
                  />
                </div>
                {/* Role filter */}
                <div className="mb-role-tabs">
                  {(['all', 'doctor', 'patient'] as const).map((roleVal) => (
                    <button
                      key={roleVal}
                      onClick={() => setUserRoleFilter(roleVal)}
                      style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: userRoleFilter === roleVal ? 'var(--mb-surface)' : 'transparent', color: userRoleFilter === roleVal ? 'var(--mb-text)' : 'var(--mb-text-muted)', fontSize: 12, fontWeight: userRoleFilter === roleVal ? 600 : 400, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
                    >
                      {roleVal.charAt(0).toUpperCase() + roleVal.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--mb-surface)', borderRadius: 14, border: '1px solid var(--mb-border)', overflow: 'hidden', boxShadow: 'var(--mb-shadow-sm)' }}>
              <div className="mb-cards-mobile">
                {filteredUsers.map((item) => (
                  <div key={item.id} style={{ border: '1px solid var(--mb-border)', background: 'var(--mb-surface-2)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: item.role === 'doctor' ? 'var(--mb-primary-soft)' : 'var(--mb-stat-ok-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: item.role === 'doctor' ? 'var(--mb-accent)' : 'var(--mb-stat-ok-text)', flexShrink: 0 }}>
                          {item.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--mb-text)' }}>{item.name}</div>
                          {item.specialty && <div style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>{item.specialty}</div>}
                        </div>
                      </div>
                      <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, background: item.role === 'doctor' ? 'var(--mb-primary-soft)' : 'var(--mb-stat-ok-bg)', color: item.role === 'doctor' ? 'var(--mb-accent)' : 'var(--mb-stat-ok-text)', fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>{item.role}</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--mb-text-secondary)', wordBreak: 'break-word' }}>{item.email}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid var(--mb-border)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, background: item.isApproved ? 'var(--mb-badge-completed-bg)' : 'var(--mb-badge-pending-bg)', color: item.isApproved ? 'var(--mb-badge-completed-text)' : 'var(--mb-badge-pending-text)', fontSize: 12, fontWeight: 600 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: item.isApproved ? 'var(--mb-success)' : 'var(--mb-warning)' }} />
                        {item.isApproved ? 'Verified & Active' : 'Pending Verification'}
                      </span>
                      {item.role === 'doctor' ? (
                        <button
                          onClick={() => handleRemoveDoctor(item.id)}
                          style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--mb-danger-soft-border)', background: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
                        >
                          Remove Partner
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--mb-text-muted)', fontStyle: 'italic' }}>System Seed Account</span>
                      )}
                    </div>
                  </div>
                ))}
                {filteredUsers.length === 0 && (
                  <div style={{ padding: '32px 16px', textAlign: 'center', fontSize: 14, color: 'var(--mb-text-muted)' }}>No user records match search parameters</div>
                )}
              </div>
              <div className="mb-table-desktop mb-table-scroll">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--mb-surface-2)' }}>
                      {['User', 'Role', 'Email Address', 'Verification Status', 'Actions'].map((h) => (
                        <th key={h} style={{ padding: '12px 20px', fontSize: 12, fontWeight: 600, color: 'var(--mb-text-muted)', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--mb-border)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((item, idx) => (
                      <tr key={item.id} style={{ borderBottom: idx < filteredUsers.length - 1 ? '1px solid var(--mb-border-soft)' : 'none' }}
                        onMouseOver={(e) => { e.currentTarget.style.background = 'var(--mb-row-hover)' }}
                        onMouseOut={(e) => { e.currentTarget.style.background = 'transparent' }}
                      >
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: item.role === 'doctor' ? 'var(--mb-primary-soft)' : 'var(--mb-stat-ok-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: item.role === 'doctor' ? 'var(--mb-accent)' : 'var(--mb-stat-ok-text)', flexShrink: 0 }}>
                              {item.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--mb-text)' }}>{item.name}</div>
                              {item.specialty && <div style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>{item.specialty}</div>}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, background: item.role === 'doctor' ? 'var(--mb-primary-soft)' : 'var(--mb-stat-ok-bg)', color: item.role === 'doctor' ? 'var(--mb-accent)' : 'var(--mb-stat-ok-text)', fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>{item.role}</span>
                        </td>
                        <td style={{ padding: '16px 20px', fontSize: 13, color: 'var(--mb-text-secondary)' }}>{item.email}</td>
                        <td style={{ padding: '16px 20px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, background: item.isApproved ? 'var(--mb-badge-completed-bg)' : 'var(--mb-badge-pending-bg)', color: item.isApproved ? 'var(--mb-badge-completed-text)' : 'var(--mb-badge-pending-text)', fontSize: 12, fontWeight: 600 }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: item.isApproved ? 'var(--mb-success)' : 'var(--mb-warning)' }} />
                            {item.isApproved ? 'Verified & Active' : 'Pending Verification'}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          {item.role === 'doctor' ? (
                            <button
                              onClick={() => handleRemoveDoctor(item.id)}
                              style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--mb-danger-soft-border)', background: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
                            >
                              Remove Partner
                            </button>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--mb-text-muted)', fontStyle: 'italic' }}>System Seed Account</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ padding: '40px', textAlign: 'center', fontSize: 14, color: 'var(--mb-text-muted)' }}>No user records match search parameters</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
    </DashboardLayout>
  )
}
