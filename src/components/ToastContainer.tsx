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
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span>{t.type === 'success' ? '✓' : '⚠️'}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
