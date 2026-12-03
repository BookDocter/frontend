export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'REJECTED'

const statusConfig: Record<AppointmentStatus, { label: string; bg: string; color: string; dot: string }> = {
  PENDING: { label: 'Pending Approval', bg: 'var(--mb-badge-pending-bg)', color: 'var(--mb-badge-pending-text)', dot: '#F59E0B' },
  CONFIRMED: { label: 'Confirmed', bg: 'var(--mb-badge-confirmed-bg)', color: 'var(--mb-badge-confirmed-text)', dot: '#3B82F6' },
  COMPLETED: { label: 'Completed', bg: 'var(--mb-badge-completed-bg)', color: 'var(--mb-badge-completed-text)', dot: '#10B981' },
  CANCELLED: { label: 'Cancelled', bg: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', dot: '#EF4444' },
  REJECTED: { label: 'Rejected', bg: 'var(--mb-badge-cancelled-bg)', color: 'var(--mb-badge-cancelled-text)', dot: '#EF4444' },
}

export default function StatusBadge({ status, compact = false }: { status: AppointmentStatus; compact?: boolean }) {
  const cfg = statusConfig[status] || statusConfig.PENDING
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? 5 : 6,
        padding: compact ? '3px 10px' : '4px 12px',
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
