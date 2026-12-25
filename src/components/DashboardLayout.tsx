import { useState, useEffect, type ReactNode } from 'react'
import ThemeToggle from './ThemeToggle'

export interface DashboardNavItem {
  id: string
  label: string
  icon: ReactNode
  badge?: number
  badgeColor?: string
}

interface DashboardLayoutProps {
  onLogoClick: () => void
  userSlot: ReactNode
  navItems: DashboardNavItem[]
  activeNav: string
  onSelectNav: (id: string) => void
  onLogout: () => void
  sidebarFooter?: ReactNode
  //node
  mobileHeaderAction?: ReactNode
  children: ReactNode
}

export default function DashboardLayout({
  onLogoClick,
  userSlot,
  navItems,
  activeNav,
  onSelectNav,
  onLogout,
  sidebarFooter,
  mobileHeaderAction,
  children,
}: DashboardLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    if (!drawerOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  const handleNavClick = (id: string) => {
    onSelectNav(id)
    setDrawerOpen(false)
  }

  return (
    <div className="mb-dashboard-shell">
      <header className="mb-mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              border: '1.5px solid var(--mb-border)',
              background: 'var(--mb-surface)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--mb-text)',
            }}
          >
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={onLogoClick}>
            <div style={{ width: 28, height: 28, background: 'var(--mb-accent)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, color: 'var(--mb-text)' }}>MediBook</span>
          </div>
        </div>
        <div className="mb-topbar-right">
          <ThemeToggle compact />
          {mobileHeaderAction}
        </div>
      </header>

      <div className="mb-mobile-tabs" role="tablist" aria-label="Dashboard sections">
        {navItems.map((item) => {
          const isActive = activeNav === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleNavClick(item.id)}
              className={`mb-mobile-tab-btn${isActive ? ' is-active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', color: isActive ? 'var(--mb-accent)' : 'var(--mb-text-muted)' }}>{item.icon}</span>
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span style={{ background: item.badgeColor || 'var(--mb-warning)', color: '#080F1C', fontSize: 11, fontWeight: 700, padding: '1px 6px', borderRadius: 20 }}>
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {drawerOpen && (
        <div className="mb-sidebar-backdrop" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
      )}

      <aside className={`mb-sidebar${drawerOpen ? ' is-open' : ''}`}>
        <div
          style={{ padding: '20px 24px', borderBottom: '1px solid var(--mb-border)', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          onClick={onLogoClick}
        >
          <div style={{ width: 32, height: 32, background: 'var(--mb-accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="var(--mb-accent-fg)" strokeWidth="2.5" strokeLinecap="round" /></svg>
          </div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, color: 'var(--mb-text)' }}>MediBook</span>
          <button
            type="button"
            className="mb-sidebar-close"
            aria-label="Close navigation menu"
            onClick={(e) => {
              e.stopPropagation()
              setDrawerOpen(false)
            }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--mb-border)' }}>
          {userSlot}
        </div>

        <nav style={{ flex: 1, padding: '12px' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 14px',
                borderRadius: 8,
                border: 'none',
                background: activeNav === item.id ? 'var(--mb-primary-soft)' : 'transparent',
                color: activeNav === item.id ? 'var(--mb-accent)' : 'var(--mb-text-secondary)',
                fontSize: 14,
                fontWeight: activeNav === item.id ? 600 : 400,
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
                textAlign: 'left',
                marginBottom: 2,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ color: activeNav === item.id ? 'var(--mb-accent)' : 'var(--mb-text-subtle)', display: 'flex', alignItems: 'center' }}>{item.icon}</span>
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span style={{ marginLeft: 'auto', background: item.badgeColor || 'var(--mb-warning)', color: '#080F1C', fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 20 }}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}

          <div style={{ padding: '12px 4px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--mb-text-muted)', paddingLeft: 10 }}>Appearance</span>
            <ThemeToggle />
          </div>

          <button
            onClick={() => {
              setDrawerOpen(false)
              onLogout()
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: 'var(--mb-danger)',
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
        {sidebarFooter && (
          <div style={{ padding: '16px 12px', borderTop: '1px solid var(--mb-border)' }}>
            {sidebarFooter}
          </div>
        )}
      </aside>

      <main className="mb-dashboard-main">
        {children}
      </main>
    </div>
  )
}
