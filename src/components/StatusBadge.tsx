export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'REJECTED'

const statusConfig: Record<AppointmentStatus, { label: string; bg: string; color: string; dot: string }> = {
  PENDING: { label: 'Pending Approval', bg: '#FEF3C7', color: '#92400E', dot: '#F59E0B' },
  CONFIRMED: { label: 'Confirmed', bg: '#DBEAFE', color: '#1E40AF', dot: '#2F6FED' },
  COMPLETED: { label: 'Completed', bg: '#D1FAE5', color: '#065F46', dot: '#10B981' },
  CANCELLED: { label: 'Cancelled', bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444' },
  REJECTED: { label: 'Rejected', bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444' },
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
