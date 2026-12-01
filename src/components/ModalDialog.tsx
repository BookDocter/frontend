import { useEffect, type ReactNode } from 'react'

interface ModalDialogProps {
  maxWidth?: number
  onClose?: () => void
  children: ReactNode
}

export default function ModalDialog({ maxWidth = 480, onClose, children }: ModalDialogProps) {
  useEffect(() => {
    if (!onClose) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div
      className="mb-modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (onClose && e.target === e.currentTarget) onClose()
      }}
    >
      <div className="mb-modal-card" style={{ maxWidth }}>
        {children}
      </div>
    </div>
  )
}
