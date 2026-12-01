import { CheckCircle2, XCircle, X } from 'lucide-react'

export default function Toast({ toast, onClose }) {
  if (!toast) return null
  const Icon = toast.type === 'error' ? XCircle : CheckCircle2
  return (
    <div className={`toast ${toast.type === 'error' ? 'toast-error' : ''}`} role="status">
      <Icon size={19} />
      <span>{toast.message}</span>
      <button className="icon-button toast-close" onClick={onClose} aria-label="Dismiss notification"><X size={16} /></button>
    </div>
  )
}
