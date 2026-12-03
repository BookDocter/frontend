import { useAuth } from '../context/AuthContext';

export default function ToastContainer() {
  const { toasts } = useAuth();
  
  if (toasts.length === 0) return null;

  return (
    <div className="mb-toast-container">
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            background: 'var(--mb-surface)',
            color: 'var(--mb-text)',
            padding: '12px 18px',
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 500,
            fontFamily: "'Inter', sans-serif",
            boxShadow: 'var(--mb-shadow-md)',
            border: '1px solid var(--mb-border)',
            borderLeft: `4px solid ${t.type === 'success' ? 'var(--mb-success)' : 'var(--mb-danger)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ flexShrink: 0, color: t.type === 'success' ? 'var(--mb-success)' : 'var(--mb-danger)', fontWeight: 700 }}>{t.type === 'success' ? '✓' : '⚠️'}</span>
          <span style={{ wordBreak: 'break-word', lineHeight: 1.4 }}>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
