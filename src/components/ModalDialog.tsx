import type { ReactNode } from 'react'

interface ModalDialogProps {
  maxWidth?: number
  children: ReactNode
}

export default function ModalDialog({ maxWidth = 480, children }: ModalDialogProps) {
  return (
    <div className="mb-modal-overlay" role="dialog" aria-modal="true">
      <div className="mb-modal-card" style={{ maxWidth }}>
        {children}
      </div>
    </div>
  )
}
