import { useState } from 'react'
import type { Page } from '../App'
import ThemeToggle from '../components/ThemeToggle'

interface Props {
  navigate: (p: Page) => void
}

type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected'

const statusConfig: Record<Status, { label: string; bg: string; color: string; dot: string; border: string }> = {
  pending: { label: 'Pending', bg: 'var(--mb-badge-pending-bg)', color: 'var(--mb-badge-pending-text)', dot: 'var(--mb-warning)', border: 'var(--mb-stat-warn-border)' },
  confirmed: { label: 'Confirmed', bg: 'var(--mb-badge-confirmed-bg)', color: 'var(--mb-badge-confirmed-text)', dot: 'var(--mb-accent-secondary)', border: 'var(--mb-stat-info-border)' },
  completed: { label: 'Completed', bg: 'var(--mb-badge-completed-bg)', color: 'var(--mb-badge-completed-text)', dot: 'var(--mb-success)', border: 'var(--mb-stat-ok-border)' },
  cancelled: { label: 'Cancelled', bg: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', dot: 'var(--mb-danger)', border: 'var(--mb-danger-soft-border)' },
  rejected: { label: 'Rejected', bg: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', dot: 'var(--mb-danger)', border: 'var(--mb-danger-soft-border)' },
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
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 6px', letterSpacing: '-0.2px' }}>{title}</h2>
      <div style={{ height: 2, width: 40, background: 'var(--mb-accent)', borderRadius: 1, marginBottom: 20 }} />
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
      <div style={{ fontSize: 11, color: 'var(--mb-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', paddingLeft: 4 }}>{label}</div>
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
    border: `1.5px solid ${error ? 'var(--mb-danger)' : focused === field ? 'var(--mb-accent)' : 'var(--mb-border)'}`,
    outline: 'none',
    fontSize: 14,
    fontFamily: 'var(--font-body)',
    color: 'var(--mb-text)',
    background: 'var(--mb-surface-2)',
    boxShadow: focused === field ? '0 0 0 3px var(--mb-focus-ring)' : error ? '0 0 0 3px rgba(248,113,113,0.18)' : 'none',
    transition: 'all 0.15s',
  })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--mb-bg)' }}>
      {/* Header */}
      <div className="mb-comp-header">
        <div style={{ maxWidth: 1200, margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('landing')}>
            <div style={{ width: 32, height: 32, background: 'var(--mb-accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--mb-text)' }}>MediBook</span>
          </div>
          <div className="mb-topbar-right">
            <ThemeToggle />
            <span style={{ fontSize: 13, background: 'var(--mb-primary-soft)', color: 'var(--mb-accent)', border: '1px solid var(--mb-primary-soft-border)', padding: '4px 12px', borderRadius: 20, fontWeight: 600 }}>Component Library</span>
          </div>
        </div>
      </div>

      <div className="mb-comp-main">
        <div style={{ marginBottom: 48 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4.5vw, 32px)', fontWeight: 800, color: 'var(--mb-text)', margin: '0 0 8px', letterSpacing: '-0.5px' }}>MediBook Design System</h1>
          <p style={{ fontSize: 16, color: 'var(--mb-text-muted)', margin: 0 }}>Reusable components, tokens, and patterns for the MediBook platform.</p>
        </div>

        {/* Color Palette */}
        <Section title="Color Tokens">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
            {[
              { name: 'Main Background', hex: '#080F1C' },
              { name: 'Secondary Bg', hex: '#0D1728' },
              { name: 'Card Background', hex: '#121F33' },
              { name: 'Elevated Card', hex: '#18283D' },
              { name: 'Primary Accent', hex: '#20C6B7' },
              { name: 'Secondary Accent', hex: '#38BDF8' },
              { name: 'Primary Text', hex: '#F1F5F9' },
              { name: 'Secondary Text', hex: '#A3B3C7' },
              { name: 'Muted Text', hex: '#718198' },
              { name: 'Border', hex: '#26364B' },
              { name: 'Success', hex: '#34D399' },
              { name: 'Warning', hex: '#FBBF24' },
              { name: 'Error', hex: '#F87171' },
            ].map((c) => (
              <div key={c.name} style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--mb-border)' }}>
                <div style={{ height: 56, background: c.hex }} />
                <div style={{ padding: '10px 12px', background: 'var(--mb-surface)' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mb-text)', marginBottom: 2 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--mb-text-muted)', fontFamily: 'monospace' }}>{c.hex}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Typography */}
        <Section title="Typography">
          <div style={{ background: 'var(--mb-surface)', borderRadius: 12, padding: '28px', border: '1px solid var(--mb-border)', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Display / H1', style: { fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 6vw, 48px)', fontWeight: 800, color: 'var(--mb-text)', letterSpacing: '-1px', lineHeight: 1.1 } },
              { label: 'H2 Heading', style: { fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 4.5vw, 32px)', fontWeight: 700, color: 'var(--mb-text)', letterSpacing: '-0.5px', lineHeight: 1.2 } },
              { label: 'H3 Section', style: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, color: 'var(--mb-text)', lineHeight: 1.3 } },
              { label: 'Body Large', style: { fontSize: 16, color: 'var(--mb-text-secondary)', lineHeight: 1.7 } },
              { label: 'Body', style: { fontSize: 14, color: 'var(--mb-text-secondary)', lineHeight: 1.65 } },
              { label: 'Caption', style: { fontSize: 12, color: 'var(--mb-text-muted)', lineHeight: 1.5 } },
              { label: 'Label', style: { fontSize: 12, fontWeight: 600, color: 'var(--mb-text-secondary)', textTransform: 'uppercase' as const, letterSpacing: '0.5px' } },
            ].map((t) => (
              <div key={t.label} className="mb-comp-type-row">
                <span style={{ fontSize: 11, color: 'var(--mb-text-muted)', width: 120, flexShrink: 0, fontFamily: 'monospace', paddingTop: 4 }}>{t.label}</span>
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
                style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', color: 'var(--mb-accent-fg)', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', boxShadow: 'var(--mb-shadow-sm)', transition: 'all 0.15s' }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'var(--mb-accent-hover)' }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'var(--mb-accent)' }}
              >
                Primary Button
              </button>
              <button
                style={{ padding: '10px 24px', borderRadius: 8, border: '1.5px solid var(--mb-border)', background: 'var(--mb-surface-2)', color: 'var(--mb-text-secondary)', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'all 0.15s' }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--mb-accent)'; e.currentTarget.style.color = 'var(--mb-accent)' }}
                onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--mb-border)'; e.currentTarget.style.color = 'var(--mb-text-secondary)' }}
              >
                Secondary Button
              </button>
              <button
                style={{ padding: '10px 24px', borderRadius: 8, border: '1.5px solid var(--mb-danger-soft-border)', background: 'var(--mb-danger-soft-bg)', color: 'var(--mb-danger)', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'all 0.15s' }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'var(--mb-danger-soft-hover)' }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'var(--mb-danger-soft-bg)' }}
              >
                Danger Button
              </button>
              <button disabled style={{ padding: '10px 24px', borderRadius: 8, border: '1px solid var(--mb-border)', background: 'var(--mb-surface-3)', color: 'var(--mb-text-muted)', fontSize: 14, fontWeight: 600, cursor: 'not-allowed', fontFamily: 'var(--font-body)', opacity: 0.65 }}>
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
                  style={{ padding: sz.padding, borderRadius: 8, border: 'none', background: 'var(--mb-accent)', color: 'var(--mb-accent-fg)', fontSize: sz.fontSize, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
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
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Default</label>
                <input
                  type="text"
                  placeholder="Enter value..."
                  style={{ ...inputStyle('default'), width: 220 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--mb-text-secondary)', marginBottom: 6 }}>Focused</label>
                <input
                  type="text"
                  placeholder="Focused state"
                  style={{ ...inputStyle('focused_demo'), border: '1.5px solid var(--mb-accent)', boxShadow: '0 0 0 3px var(--mb-focus-ring)', width: 220 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--mb-danger)', marginBottom: 6 }}>Error</label>
                <input
                  type="text"
                  value="invalid@"
                  readOnly
                  style={{ ...inputStyle('error', true), width: 220 }}
                />
                <p style={{ fontSize: 12, color: 'var(--mb-danger)', margin: '4px 0 0' }}>Invalid email address</p>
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
                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=300&fit=crop&auto=format" alt="Dr. Sarah Mitchell" style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block', background: 'var(--mb-surface-2)' }} />
                <div style={{ position: 'absolute', top: 10, right: 10, background: 'var(--mb-badge-completed-bg)', color: 'var(--mb-badge-completed-text)', fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20 }}>● Available</div>
              </div>
              <div style={{ padding: '16px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 3px' }}>Dr. Sarah Mitchell</h3>
                <p style={{ fontSize: 13, color: 'var(--mb-accent)', fontWeight: 500, margin: '0 0 10px' }}>Cardiologist</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--mb-text-muted)' }}>14 yrs exp</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--mb-warning)"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--mb-text)' }}>4.9</span>
                    <span style={{ fontSize: 11, color: 'var(--mb-text-muted)' }}>(312)</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--mb-border-soft)' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--mb-text)' }}>$120<span style={{ fontSize: 11, fontWeight: 400, color: 'var(--mb-text-muted)' }}>/visit</span></span>
                  <button style={{ padding: '7px 16px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', color: 'var(--mb-accent-fg)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>View Profile</button>
                </div>
              </div>
            </div>
          </ShowBox>
        </Section>

        {/* Appointment Card */}
        <Section title="Appointment Card">
          <ShowBox label="List card with doctor, date, time, status badge, actions">
            <div style={{ background: 'var(--mb-surface)', borderRadius: 14, border: '1px solid var(--mb-border)', padding: '18px 22px', width: '100%', display: 'flex', alignItems: 'center', gap: 16, boxShadow: 'var(--mb-shadow-sm)', flexWrap: 'wrap' }}>
              <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&h=100&fit=crop&auto=format" alt="" style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover', flexShrink: 0, background: 'var(--mb-surface-2)' }} />
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--mb-text)', fontFamily: 'var(--font-display)' }}>Dr. Sarah Mitchell</div>
                <div style={{ fontSize: 12, color: 'var(--mb-accent)', fontWeight: 500 }}>Cardiologist</div>
                <div style={{ fontSize: 12, color: 'var(--mb-text-muted)', marginTop: 3 }}>"Annual heart checkup"</div>
              </div>
              <div style={{ fontSize: 13, color: 'var(--mb-text-secondary)', textAlign: 'right', lineHeight: 1.8 }}>
                <div style={{ fontWeight: 500 }}>Jul 28, 2025</div>
                <div>10:00 AM · $120</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                <StatusBadge status="confirmed" />
                <button style={{ padding: '6px 14px', borderRadius: 8, border: '1.5px solid var(--mb-primary-soft-border)', background: 'var(--mb-primary-soft)', color: 'var(--mb-accent)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>View Details</button>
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
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--mb-text)', margin: '0 0 4px' }}>Confirm Appointment</h3>
                  <p style={{ fontSize: 13, color: 'var(--mb-text-muted)', margin: 0 }}>Dr. Sarah Mitchell · Mon, Jul 28 at 10:00 AM</p>
                </div>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--mb-text-muted)' }}>
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                </button>
              </div>
              <div style={{ padding: '12px', background: 'var(--mb-surface-2)', border: '1px solid var(--mb-border-soft)', borderRadius: 8, marginBottom: 16, fontSize: 13, color: 'var(--mb-text-secondary)' }}>Total: <strong style={{ color: 'var(--mb-text)' }}>$125.00</strong></div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{ flex: 1, padding: '11px', borderRadius: 8, border: '1.5px solid var(--mb-border)', background: 'var(--mb-surface-2)', fontSize: 13, fontWeight: 600, color: 'var(--mb-text-secondary)', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Cancel</button>
                <button style={{ flex: 1, padding: '11px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', fontSize: 13, fontWeight: 700, color: 'var(--mb-accent-fg)', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Confirm</button>
              </div>
            </div>
          </ShowBox>
        </Section>

        {/* Navbar */}
        <Section title="Navbar">
          <ShowBox label="Sticky top navigation with logo, links, auth buttons">
            <div style={{ background: 'var(--mb-surface)', border: '1px solid var(--mb-border)', borderRadius: 12, padding: '12px 20px', width: '100%', minHeight: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, boxShadow: 'var(--mb-shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 30, height: 30, background: 'var(--mb-accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" /></svg>
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, color: 'var(--mb-text)' }}>MediBook</span>
              </div>
              <div className="hidden-mobile" style={{ display: 'flex', gap: 24 }}>
                {['Find Doctors', 'Specialists', 'How It Works'].map((l) => (
                  <a key={l} href="#" style={{ fontSize: 13, color: 'var(--mb-text-secondary)', textDecoration: 'none', fontWeight: 500 }}>{l}</a>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={{ padding: '7px 16px', borderRadius: 8, border: '1.5px solid var(--mb-border)', background: 'transparent', fontSize: 13, fontWeight: 500, color: 'var(--mb-text-secondary)', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Login</button>
                <button style={{ padding: '7px 16px', borderRadius: 8, border: 'none', background: 'var(--mb-accent)', fontSize: 13, fontWeight: 600, color: 'var(--mb-accent-fg)', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Register</button>
              </div>
            </div>
          </ShowBox>
        </Section>

        {/* Sidebar */}
        <Section title="Sidebar Navigation">
          <ShowBox label="Dashboard sidebar with nav items and active state">
            <div style={{ background: 'var(--mb-surface)', border: '1px solid var(--mb-border)', borderRadius: 12, width: '100%', maxWidth: 220, overflow: 'hidden' }}>
              <div style={{ padding: '16px', borderBottom: '1px solid var(--mb-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, background: 'var(--mb-accent)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2" strokeLinecap="round" /></svg>
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--mb-text)' }}>MediBook</span>
              </div>
              <div style={{ padding: '8px' }}>
                {[
                  { label: 'My Appointments', active: true },
                  { label: 'My Profile', active: false },
                  { label: 'Medical Records', active: false },
                ].map((item) => (
                  <div key={item.label} style={{ padding: '10px 12px', borderRadius: 8, background: item.active ? 'var(--mb-primary-soft)' : 'transparent', color: item.active ? 'var(--mb-accent)' : 'var(--mb-text-secondary)', fontSize: 13, fontWeight: item.active ? 600 : 400, marginBottom: 2 }}>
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
                { type: 'success', icon: '✓', msg: 'Appointment booked successfully!', bg: 'var(--mb-stat-ok-bg)', border: 'var(--mb-stat-ok-border)', color: 'var(--mb-stat-ok-text)', dotColor: 'var(--mb-success)' },
                { type: 'warning', icon: '!', msg: 'Appointment pending doctor confirmation.', bg: 'var(--mb-stat-warn-bg)', border: 'var(--mb-stat-warn-border)', color: 'var(--mb-stat-warn-text)', dotColor: 'var(--mb-warning)' },
                { type: 'error', icon: '✕', msg: 'Unable to cancel — contact support.', bg: 'var(--mb-danger-soft-bg)', border: 'var(--mb-danger-soft-border)', color: 'var(--mb-danger)', dotColor: 'var(--mb-danger)' },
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
                    boxShadow: 'var(--mb-shadow-sm)',
                    width: '100%',
                    maxWidth: 380,
                  }}
                >
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: toast.dotColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'var(--mb-accent-fg)', flexShrink: 0 }}>
                    {toast.icon}
                  </div>
                  <span style={{ fontSize: 13, color: toast.color, fontWeight: 500, flex: 1 }}>{toast.msg}</span>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: toast.color, opacity: 0.7, padding: 0 }}>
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
