import { useState } from 'react'
import type { Page } from '../App'
import ThemeToggle from '../components/ThemeToggle'

interface Props {
  navigate: (p: Page) => void
}

type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected'

const statusConfig: Record<Status, { label: string; bg: string; color: string; dot: string; border: string }> = {
  pending: { label: 'Pending', bg: '#FEF3C7', color: '#92400E', dot: '#F59E0B', border: '#FDE68A' },
  confirmed: { label: 'Confirmed', bg: '#DBEAFE', color: '#1E40AF', dot: '#2F6FED', border: '#BFDBFE' },
  completed: { label: 'Completed', bg: '#D1FAE5', color: '#065F46', dot: '#10B981', border: '#A7F3D0' },
  cancelled: { label: 'Cancelled', bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444', border: '#FCA5A5' },
  rejected: { label: 'Rejected', bg: '#FEE2E2', color: '#991B1B', dot: '#DC2626', border: '#FCA5A5' },
}

function StatusBadge({ status }: { status: Status }) {
  const cfg = statusConfig[status]
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 12px', borderRadius: 20,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 48 }}>
      <h2 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 6px', letterSpacing: '-0.2px' }}>{title}</h2>
      <div style={{ height: 2, width: 40, background: '#2F6FED', borderRadius: 1, marginBottom: 20 }} />
      {children}
    </section>
  )
}

function ShowBox({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="mb-comp-showbox">
        {children}
      </div>
      <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', paddingLeft: 4 }}>{label}</div>
    </div>
  )
}

export default function ComponentLibrary({ navigate }: Props) {
  const [focused] = useState<string | null>(null)

  const inputStyle = (field: string, error?: boolean): React.CSSProperties => ({
    width: '100%',
    maxWidth: 240,
    padding: '10px 12px',
    borderRadius: 8,
    border: `1.5px solid ${error ? '#EF4444' : focused === field ? '#3B82F6' : 'var(--mb-border)'}`,
    outline: 'none',
    fontSize: 14,
    fontFamily: "'Inter', sans-serif",
    color: 'var(--mb-text)',
    background: 'var(--mb-surface)',
    boxShadow: focused === field ? '0 0 0 3px rgba(47,111,237,0.1)' : error ? '0 0 0 3px rgba(239,68,68,0.1)' : 'none',
    transition: 'all 0.15s',
  })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--mb-bg)' }}>
      {/* Header */}
      <div className="mb-comp-header">
        <div style={{ maxWidth: 1200, margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('landing')}>
            <div style={{ width: 32, height: 32, background: '#2F6FED', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </div>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 18, color: 'var(--mb-text)' }}>MediBook</span>
          </div>
          <div className="mb-topbar-right">
            <ThemeToggle />
            <span style={{ fontSize: 13, background: 'var(--mb-primary-soft)', color: '#3B82F6', padding: '4px 12px', borderRadius: 20, fontWeight: 600 }}>Component Library</span>
          </div>
        </div>
      </div>

      <div className="mb-comp-main">
        <div style={{ marginBottom: 48 }}>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(24px, 4.5vw, 32px)', fontWeight: 800, color: 'var(--mb-text)', margin: '0 0 8px', letterSpacing: '-0.5px' }}>MediBook Design System</h1>
          <p style={{ fontSize: 16, color: 'var(--mb-text-muted)', margin: 0 }}>Reusable components, tokens, and patterns for the MediBook platform.</p>
        </div>

        {/* Color Palette */}
        <Section title="Color Tokens">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
            {[
              { name: 'Primary', hex: '#2F6FED', text: '#fff' },
              { name: 'Primary Dark', hex: '#1E56C8', text: '#fff' },
              { name: 'Primary Light', hex: '#EBF1FD', text: '#2F6FED' },
              { name: 'Success', hex: '#10B981', text: '#fff' },
              { name: 'Success Light', hex: '#D1FAE5', text: '#065F46' },
              { name: 'Warning', hex: '#F59E0B', text: '#fff' },
              { name: 'Warning Light', hex: '#FEF3C7', text: '#92400E' },
              { name: 'Danger', hex: '#EF4444', text: '#fff' },
              { name: 'Danger Light', hex: '#FEE2E2', text: '#991B1B' },
              { name: 'Text', hex: '#0F172A', text: '#fff' },
              { name: 'Muted', hex: '#64748B', text: '#fff' },
              { name: 'Subtle', hex: '#94A3B8', text: '#fff' },
              { name: 'Border', hex: '#E2E8F0', text: '#475569' },
              { name: 'Surface', hex: '#F8FAFC', text: '#475569' },
            ].map((c) => (
              <div key={c.name} style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--mb-border)' }}>
                <div style={{ height: 56, background: c.hex }} />
                <div style={{ padding: '10px 12px', background: 'var(--mb-surface)' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mb-text)', marginBottom: 2 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'monospace' }}>{c.hex}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Typography */}
        <Section title="Typography">
          <div style={{ background: 'var(--mb-surface)', borderRadius: 12, padding: '28px', border: '1px solid var(--mb-border)', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Display / H1', style: { fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(28px, 6vw, 48px)', fontWeight: 800, color: 'var(--mb-text)', letterSpacing: '-1px', lineHeight: 1.1 } },
              { label: 'H2 Heading', style: { fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(22px, 4.5vw, 32px)', fontWeight: 700, color: 'var(--mb-text)', letterSpacing: '-0.5px', lineHeight: 1.2 } },
              { label: 'H3 Section', style: { fontFamily: "'Poppins', sans-serif", fontSize: 22, fontWeight: 600, color: 'var(--mb-text)', lineHeight: 1.3 } },
              { label: 'Body Large', style: { fontSize: 16, color: 'var(--mb-text-secondary)', lineHeight: 1.7 } },
              { label: 'Body', style: { fontSize: 14, color: 'var(--mb-text-secondary)', lineHeight: 1.65 } },
              { label: 'Caption', style: { fontSize: 12, color: '#94A3B8', lineHeight: 1.5 } },
              { label: 'Label', style: { fontSize: 12, fontWeight: 600, color: '#374151', textTransform: 'uppercase' as const, letterSpacing: '0.5px' } },
            ].map((t) => (
              <div key={t.label} className="mb-comp-type-row">
                <span style={{ fontSize: 11, color: '#94A3B8', width: 120, flexShrink: 0, fontFamily: 'monospace', paddingTop: 4 }}>{t.label}</span>
                <span style={t.style}>MediBook Healthcare</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Status Badges */}
        <Section title="Status Badge Components">
          <ShowBox label="All states — pill badges with color-coded dots">
            {(['pending', 'confirmed', 'completed', 'cancelled', 'rejected'] as Status[]).map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </ShowBox>
        </Section>

        {/* Buttons */}
        <Section title="Buttons">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <ShowBox label="Primary, Secondary, Danger, Disabled">
              <button
                style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: '#2F6FED', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", boxShadow: '0 2px 8px rgba(47,111,237,0.32)', transition: 'all 0.15s' }}
                onMouseOver={(e) => { e.currentTarget.style.background = '#1E56C8' }}
                onMouseOut={(e) => { e.currentTarget.style.background = '#2F6FED' }}
              >
                Primary Button
              </button>
              <button
                style={{ padding: '10px 24px', borderRadius: 8, border: '1.5px solid #E2E8F0', background: '#fff', color: '#475569', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'all 0.15s' }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = '#2F6FED'; e.currentTarget.style.color = '#2F6FED' }}
                onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#475569' }}
              >
                Secondary Button
              </button>
              <button
                style={{ padding: '10px 24px', borderRadius: 8, border: '1.5px solid #FCA5A5', background: '#FFF5F5', color: '#EF4444', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'all 0.15s' }}
                onMouseOver={(e) => { e.currentTarget.style.background = '#FEE2E2' }}
                onMouseOut={(e) => { e.currentTarget.style.background = '#FFF5F5' }}
              >
                Danger Button
              </button>
              <button disabled style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: '#E2E8F0', color: '#94A3B8', fontSize: 14, fontWeight: 600, cursor: 'not-allowed', fontFamily: "'Inter', sans-serif" }}>
                Disabled
              </button>
            </ShowBox>

            <ShowBox label="Sizes — small, default, large">
              {[
                { label: 'Small', padding: '6px 16px', fontSize: 12 },
                { label: 'Default', padding: '10px 20px', fontSize: 14 },
                { label: 'Large', padding: '13px 28px', fontSize: 15 },
              ].map((sz) => (
                <button
                  key={sz.label}
                  style={{ padding: sz.padding, borderRadius: 8, border: 'none', background: '#2F6FED', color: '#fff', fontSize: sz.fontSize, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
                >
                  {sz.label}
                </button>
              ))}
            </ShowBox>
          </div>
        </Section>

        {/* Input fields */}
        <Section title="Input Fields">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <ShowBox label="Default, Focused, Error states">
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Default</label>
                <input
                  type="text"
                  placeholder="Enter value..."
                  style={{ ...inputStyle('default'), width: 220 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Focused</label>
                <input
                  type="text"
                  placeholder="Focused state"
                  style={{ ...inputStyle('focused_demo'), border: '1.5px solid #2F6FED', boxShadow: '0 0 0 3px rgba(47,111,237,0.1)', width: 220 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#EF4444', marginBottom: 6 }}>Error</label>
                <input
                  type="text"
                  value="invalid@"
                  readOnly
                  style={{ ...inputStyle('error', true), width: 220 }}
                />
                <p style={{ fontSize: 12, color: '#EF4444', margin: '4px 0 0' }}>Invalid email address</p>
              </div>
            </ShowBox>
          </div>
        </Section>

        {/* Doctor Card */}
        <Section title="Doctor Card">
          <ShowBox label="Card with photo, specialty, rating, fee, CTA">
            <div
              style={{ background: 'var(--mb-surface)', borderRadius: 14, border: '1px solid var(--mb-border)', overflow: 'hidden', width: '100%', maxWidth: 280, boxShadow: 'var(--mb-shadow-sm)' }}
            >
              <div style={{ position: 'relative' }}>
                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=300&fit=crop&auto=format" alt="Dr. Sarah Mitchell" style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block', background: '#EBF1FD' }} />
                <div style={{ position: 'absolute', top: 10, right: 10, background: '#D1FAE5', color: '#065F46', fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20 }}>● Available</div>
              </div>
              <div style={{ padding: '16px' }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 15, fontWeight: 700, color: '#0F172A', margin: '0 0 3px' }}>Dr. Sarah Mitchell</h3>
                <p style={{ fontSize: 13, color: '#2F6FED', fontWeight: 500, margin: '0 0 10px' }}>Cardiologist</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: '#64748B' }}>14 yrs exp</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>4.9</span>
                    <span style={{ fontSize: 11, color: '#94A3B8' }}>(312)</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid #F1F5F9' }}>
                  <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color: '#0F172A' }}>$120<span style={{ fontSize: 11, fontWeight: 400, color: '#94A3B8' }}>/visit</span></span>
                  <button style={{ padding: '7px 16px', borderRadius: 8, border: 'none', background: '#2F6FED', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>View Profile</button>
                </div>
              </div>
            </div>
          </ShowBox>
        </Section>

        {/* Appointment Card */}
        <Section title="Appointment Card">
          <ShowBox label="List card with doctor, date, time, status badge, actions">
            <div style={{ background: 'var(--mb-surface)', borderRadius: 14, border: '1px solid var(--mb-border)', padding: '18px 22px', width: '100%', display: 'flex', alignItems: 'center', gap: 16, boxShadow: 'var(--mb-shadow-sm)', flexWrap: 'wrap' }}>
              <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&h=100&fit=crop&auto=format" alt="" style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover', flexShrink: 0, background: '#EBF1FD' }} />
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: "'Poppins', sans-serif" }}>Dr. Sarah Mitchell</div>
                <div style={{ fontSize: 12, color: '#2F6FED', fontWeight: 500 }}>Cardiologist</div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 3 }}>"Annual heart checkup"</div>
              </div>
              <div style={{ fontSize: 13, color: '#475569', textAlign: 'right', lineHeight: 1.8 }}>
                <div style={{ fontWeight: 500 }}>Jul 28, 2025</div>
                <div>10:00 AM · $120</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                <StatusBadge status="confirmed" />
                <button style={{ padding: '6px 14px', borderRadius: 8, border: '1.5px solid #BFDBFE', background: '#EBF1FD', color: '#2F6FED', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>View Details</button>
              </div>
            </div>
          </ShowBox>
        </Section>

        {/* Modal */}
        <Section title="Modal / Dialog">
          <ShowBox label="Confirmation modal with header, body, action buttons">
            <div style={{ background: 'var(--mb-surface)', borderRadius: 16, padding: '24px', width: '100%', maxWidth: 400, boxShadow: 'var(--mb-shadow-md)', border: '1px solid var(--mb-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color: '#0F172A', margin: '0 0 4px' }}>Confirm Appointment</h3>
                  <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>Dr. Sarah Mitchell · Mon, Jul 28 at 10:00 AM</p>
                </div>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                </button>
              </div>
              <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: 8, marginBottom: 16, fontSize: 13, color: '#475569' }}>Total: <strong style={{ color: '#0F172A' }}>$125.00</strong></div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{ flex: 1, padding: '11px', borderRadius: 8, border: '1.5px solid #E2E8F0', background: '#fff', fontSize: 13, fontWeight: 600, color: '#475569', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Cancel</button>
                <button style={{ flex: 1, padding: '11px', borderRadius: 8, border: 'none', background: '#2F6FED', fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Confirm</button>
              </div>
            </div>
          </ShowBox>
        </Section>

        {/* Navbar */}
        <Section title="Navbar">
          <ShowBox label="Sticky top navigation with logo, links, auth buttons">
            <div style={{ background: 'var(--mb-surface)', border: '1px solid var(--mb-border)', borderRadius: 12, padding: '12px 20px', width: '100%', minHeight: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, boxShadow: 'var(--mb-shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 30, height: 30, background: '#2F6FED', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></svg>
                </div>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 17, color: '#0F172A' }}>MediBook</span>
              </div>
              <div className="hidden-mobile" style={{ display: 'flex', gap: 24 }}>
                {['Find Doctors', 'Specialists', 'How It Works'].map((l) => (
                  <a key={l} href="#" style={{ fontSize: 13, color: '#475569', textDecoration: 'none', fontWeight: 500 }}>{l}</a>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={{ padding: '7px 16px', borderRadius: 8, border: '1.5px solid #E2E8F0', background: 'transparent', fontSize: 13, fontWeight: 500, color: '#475569', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Login</button>
                <button style={{ padding: '7px 16px', borderRadius: 8, border: 'none', background: '#2F6FED', fontSize: 13, fontWeight: 600, color: '#fff', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Register</button>
              </div>
            </div>
          </ShowBox>
        </Section>

        {/* Sidebar */}
        <Section title="Sidebar Navigation">
          <ShowBox label="Dashboard sidebar with nav items and active state">
            <div style={{ background: 'var(--mb-surface)', border: '1px solid var(--mb-border)', borderRadius: 12, width: '100%', maxWidth: 220, overflow: 'hidden' }}>
              <div style={{ padding: '16px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, background: '#2F6FED', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>
                </div>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 15, color: '#0F172A' }}>MediBook</span>
              </div>
              <div style={{ padding: '8px' }}>
                {[
                  { label: 'My Appointments', active: true },
                  { label: 'My Profile', active: false },
                  { label: 'Medical Records', active: false },
                ].map((item) => (
                  <div key={item.label} style={{ padding: '10px 12px', borderRadius: 8, background: item.active ? '#EBF1FD' : 'transparent', color: item.active ? '#2F6FED' : '#475569', fontSize: 13, fontWeight: item.active ? 600 : 400, marginBottom: 2 }}>
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          </ShowBox>
        </Section>

        {/* Toast */}
        <Section title="Toast Notifications">
          <ShowBox label="Success, warning, and error toast variants">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
              {[
                { type: 'success', icon: '✓', msg: 'Appointment booked successfully!', bg: '#D1FAE5', border: '#A7F3D0', color: '#065F46', dotColor: '#10B981' },
                { type: 'warning', icon: '!', msg: 'Appointment pending doctor confirmation.', bg: '#FEF3C7', border: '#FDE68A', color: '#92400E', dotColor: '#F59E0B' },
                { type: 'error', icon: '✕', msg: 'Unable to cancel — contact support.', bg: '#FEE2E2', border: '#FCA5A5', color: '#991B1B', dotColor: '#EF4444' },
              ].map((toast) => (
                <div
                  key={toast.type}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '14px 16px',
                    background: toast.bg,
                    border: `1px solid ${toast.border}`,
                    borderRadius: 10,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                    width: '100%',
                    maxWidth: 380,
                  }}
                >
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: toast.dotColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
                    {toast.icon}
                  </div>
                  <span style={{ fontSize: 13, color: toast.color, fontWeight: 500, flex: 1 }}>{toast.msg}</span>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: toast.color, opacity: 0.5, padding: 0 }}>
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </ShowBox>
        </Section>
      </div>
    </div>
  )
}
