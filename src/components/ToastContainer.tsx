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
            background: t.type === 'success' ? '#10B981' : '#EF4444',
            color: '#fff',
            padding: '12px 20px',
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 500,
            fontFamily: "'Inter', sans-serif",
            boxShadow: 'var(--mb-shadow-md)',
            border: '1px solid rgba(255,255,255,0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ flexShrink: 0 }}>{t.type === 'success' ? '✓' : '⚠️'}</span>
          <span style={{ wordBreak: 'break-word', lineHeight: 1.4 }}>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
