import React, { useState, useEffect } from 'react'
import type { Page } from '../App'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'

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
  const { user, logout, showToast } = useAuth()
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
    { label: 'Verified Doctors', val: approvedDoctors.length, bg: '#DBEAFE', color: '#1E40AF', border: '#BFDBFE' },
    { label: 'Registered Patients', val: 10, bg: '#D1FAE5', color: '#065F46', border: '#A7F3D0' },
    { label: 'Pending Approvals', val: pendingCount, bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
    { label: 'Total Partners', val: totalDoctors, bg: '#F3F0FF', color: '#7C3AED', border: '#D8B4FE' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{ width: 260, background: '#fff', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', flexShrink: 0, position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('landing')}>
          <div style={{ width: 32, height: 32, background: '#2F6FED', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></svg>
          </div>
          <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 18, color: '#0F172A' }}>MediBook</span>
        </div>

        <div style={{ padding: '16px 24px', borderBottom: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #7C3AED, #5B21B6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>AD</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>System Admin</div>
              <div style={{ fontSize: 11, background: '#F3F0FF', color: '#7C3AED', padding: '2px 8px', borderRadius: 20, fontWeight: 600, display: 'inline-block', marginTop: 2 }}>Administrator</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '12px 12px' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveNav(item.id as any)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 14px',
                borderRadius: 8,
                border: 'none',
                background: activeNav === item.id ? '#EBF1FD' : 'transparent',
                color: activeNav === item.id ? '#2F6FED' : '#475569',
                fontSize: 14,
                fontWeight: activeNav === item.id ? 600 : 400,
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
                textAlign: 'left',
                marginBottom: 2,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ color: activeNav === item.id ? '#2F6FED' : '#94A3B8' }}>{item.icon}</span>
              {item.label}
              {'badge' in item && (item as any).badge > 0 && (
                <span style={{ marginLeft: 'auto', background: '#EF4444', color: '#fff', fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 20 }}>{(item as any).badge}</span>
              )}
            </button>
          ))}

          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: '#EF4444',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'Inter', sans-serif",
              textAlign: 'left',
              marginTop: 20,
            }}
          >
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </nav>
      </aside>

      {/* Main content viewport */}
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto', minWidth: 0 }}>
        {/* VIEW 1: Overview */}
        {activeNav === 'overview' && (
          <div>
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: '0 0 28px', letterSpacing: '-0.3px' }}>Administrator Panel</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
              {stats.map((s) => (
                <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 14, padding: '20px 22px' }}>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: 32, fontWeight: 800, color: s.color }}>{s.val}</div>
                  <div style={{ fontSize: 13, color: s.color, opacity: 0.8, fontWeight: 500, marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {pendingCount > 0 && (
              <div
                style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
                onClick={() => setActiveNav('approvals')}
              >
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                  <path d="M12 8v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span style={{ fontSize: 14, color: '#92400E', fontWeight: 500 }}>
                  {pendingCount} doctor registration{pendingCount > 1 ? 's' : ''} awaiting credentials review.
                </span>
                <span style={{ marginLeft: 'auto', fontSize: 13, color: '#D97706', fontWeight: 600 }}>Review →</span>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: Doctor Approvals */}
        {activeNav === 'approvals' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.3px' }}>Doctor Registration Approvals</h1>
              <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>{pendingCount} application requests pending</p>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: 40, color: '#64748B' }}>Loading registry...</div>
            ) : pendingRequests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 24px', background: '#fff', borderRadius: 14, border: '1px solid #E2E8F0', color: '#94A3B8' }}>
                <p style={{ margin: 0 }}>No doctor registrations currently pending review.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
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
                    <div style={{ width: 64, height: 64, borderRadius: 14, background: '#EBF1FD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', flexShrink: 0 }}>
                      👨‍⚕️
                    </div>

                    <div style={{ flex: 1, minWidth: 180 }}>
                      <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 16, fontWeight: 700, color: '#0F172A', margin: '0 0 3px' }}>{req.name}</h3>
                      <p style={{ fontSize: 13, color: '#2F6FED', fontWeight: 500, margin: '0 0 8px' }}>{req.specialization} · {req.experience} Years exp</p>
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12, color: '#64748B' }}>
                          <strong style={{ color: '#0F172A' }}>Contact Email:</strong> {req.email}
                        </span>
                        <span style={{ fontSize: 12, color: '#64748B' }}>
                          <strong style={{ color: '#0F172A' }}>Qualifications:</strong> {req.qualification || 'MBBS, MD'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <button
                        onClick={() => handleApprove(req.userId)}
                        style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: '#D1FAE5', color: '#065F46', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', gap: 6 }}
                      >
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        Approve
                      </button>
                      <button
                        onClick={() => handleRemoveDoctor(req.userId)}
                        style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: '#FEE2E2', color: '#991B1B', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', gap: 6 }}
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
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 26, fontWeight: 700, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.3px' }}>User Management Directory</h1>
                <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>{filteredUsers.length} active registered listings</p>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {/* Search */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '0 12px' }}>
                  <svg width="15" height="15" fill="none" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" stroke="#94A3B8" strokeWidth="2"/><path d="M20 20l-3-3" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round"/></svg>
                  <input
                    type="text"
                    placeholder="Search users by name..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    style={{ padding: '9px 0', border: 'none', outline: 'none', fontSize: 13, fontFamily: "'Inter', sans-serif", background: 'transparent', width: 180 }}
                  />
                </div>
                {/* Role filter */}
                <div style={{ display: 'flex', background: '#F1F5F9', borderRadius: 8, padding: 3, gap: 2 }}>
                  {(['all', 'doctor', 'patient'] as const).map((roleVal) => (
                    <button
                      key={roleVal}
                      onClick={() => setUserRoleFilter(roleVal)}
                      style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: userRoleFilter === roleVal ? '#fff' : 'transparent', color: userRoleFilter === roleVal ? '#0F172A' : '#64748B', fontSize: 12, fontWeight: userRoleFilter === roleVal ? 600 : 400, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
                    >
                      {roleVal.charAt(0).toUpperCase() + roleVal.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC' }}>
                      {['User', 'Role', 'Email Address', 'Verification Status', 'Actions'].map((h) => (
                        <th key={h} style={{ padding: '12px 20px', fontSize: 12, fontWeight: 600, color: '#64748B', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((item, idx) => (
                      <tr key={item.id} style={{ borderBottom: idx < filteredUsers.length - 1 ? '1px solid #F1F5F9' : 'none' }}
                        onMouseOver={(e) => { e.currentTarget.style.background = '#FAFAFA' }}
                        onMouseOut={(e) => { e.currentTarget.style.background = 'transparent' }}
                      >
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: item.role === 'doctor' ? '#EBF1FD' : '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: item.role === 'doctor' ? '#2F6FED' : '#065F46', flexShrink: 0 }}>
                              {item.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{item.name}</div>
                              {item.specialty && <div style={{ fontSize: 12, color: '#94A3B8' }}>{item.specialty}</div>}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, background: item.role === 'doctor' ? '#EBF1FD' : '#F0FDF4', color: item.role === 'doctor' ? '#2F6FED' : '#065F46', fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>{item.role}</span>
                        </td>
                        <td style={{ padding: '16px 20px', fontSize: 13, color: '#475569' }}>{item.email}</td>
                        <td style={{ padding: '16px 20px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, background: item.isApproved ? '#D1FAE5' : '#FEF3C7', color: item.isApproved ? '#065F46' : '#92400E', fontSize: 12, fontWeight: 600 }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: item.isApproved ? '#10B981' : '#F59E0B' }} />
                            {item.isApproved ? 'Verified & Active' : 'Pending Verification'}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          {item.role === 'doctor' ? (
                            <button
                              onClick={() => handleRemoveDoctor(item.id)}
                              style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#FEE2E2', color: '#991B1B', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
                            >
                              Remove Partner
                            </button>
                          ) : (
                            <span style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>System Seed Account</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ padding: '40px', textAlign: 'center', fontSize: 14, color: '#94A3B8' }}>No user records match search parameters</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
