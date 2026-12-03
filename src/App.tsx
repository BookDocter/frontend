import { useState, type ReactNode, Component } from 'react'
import LandingPage from './pages/LandingPage'
import RegisterPage from './pages/RegisterPage'
import LoginPage from './pages/LoginPage'
import DoctorListingPage from './pages/DoctorListingPage'
import DoctorDetailPage from './pages/DoctorDetailPage'
import PatientDashboard from './pages/PatientDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import AdminDashboard from './pages/AdminDashboard'
import ComponentLibrary from './pages/ComponentLibrary'

import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import ToastContainer from './components/ToastContainer'

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'var(--mb-bg)', fontFamily: "'Inter', sans-serif" }}>
          <div style={{ textAlign: 'center', padding: 24, maxWidth: 420, width: '100%', background: 'var(--mb-surface)', borderRadius: 16, border: '1px solid var(--mb-border)' }}>
            <h2 style={{ margin: 0, color: 'var(--mb-text)' }}>Something went wrong.</h2>
            <p style={{ marginTop: 12, color: 'var(--mb-text-muted)' }}>Please refresh the app and try again.</p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export type Page =
  | 'landing'
  | 'register'
  | 'login'
  | 'doctors'
  | 'doctor-detail'
  | 'patient-dashboard'
  | 'doctor-dashboard'
  | 'admin-dashboard'
  | 'components'

function AppContent() {
  const [page, setPage] = useState<Page>('landing')
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null) // State to pass to DoctorDetailPage
  const { user, token, showToast, loading } = useAuth()

  const navigate = (p: Page, extraParams?: { doctorId?: string }) => {
    // 1. Authentication and Role Checks
    if (p === 'patient-dashboard' && (!token || user?.role !== 'PATIENT')) {
      showToast('Please sign in as a Patient to access the dashboard.', 'error')
      setPage('login')
      return
    }

    if (p === 'doctor-dashboard' && (!token || user?.role !== 'DOCTOR')) {
      showToast('Please sign in as a Doctor to access the management panel.', 'error')
      setPage('login')
      return
    }

    if (p === 'admin-dashboard' && (!token || user?.role !== 'ADMIN')) {
      showToast('Access denied: Administrator permissions required.', 'error')
      setPage('login')
      return
    }

    // Capture extra parameters (e.g. which doctor's detail page to open)
    if (extraParams?.doctorId) {
      setSelectedDoctorId(extraParams.doctorId)
    }

    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }



  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 20, background: 'var(--mb-bg)', fontFamily: "'Inter', sans-serif" }}>
        <div style={{ textAlign: 'center', maxWidth: 360 }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--mb-accent)', marginBottom: 12, fontFamily: "var(--font-display)" }}>MediBook</div>
          <div style={{ color: 'var(--mb-text-muted)', fontSize: 14 }}>Retrieving secure session context...</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Inter', sans-serif", overflowX: 'hidden', width: '100%', background: 'var(--mb-page-bg)', color: 'var(--mb-text)' }}>


      {page === 'landing' && <LandingPage navigate={navigate} />}
      {page === 'register' && <RegisterPage navigate={navigate} />}
      {page === 'login' && <LoginPage navigate={navigate} />}
      {page === 'doctors' && <DoctorListingPage navigate={navigate} />}
      {page === 'doctor-detail' && <DoctorDetailPage navigate={navigate} doctorId={selectedDoctorId} />}
      {page === 'patient-dashboard' && <PatientDashboard navigate={navigate} />}
      {page === 'doctor-dashboard' && <DoctorDashboard navigate={navigate} />}
      {page === 'admin-dashboard' && <AdminDashboard navigate={navigate} />}
      {page === 'components' && <ComponentLibrary navigate={navigate} />}
      
      <ToastContainer />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppErrorBoundary>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </AppErrorBoundary>
    </ThemeProvider>
  )
}
