import { X } from 'lucide-react'

export const Spinner = ({ size = 32 }) => (
  <div className="spinner" style={{ width: size, height: size }} />
)

export const LoadingCenter = () => (
  <div className="loading-center"><Spinner /></div>
)

export const EmptyState = ({ icon = '📦', title, subtitle, action }) => (
  <div className="empty-state">
    <span className="empty-state-icon">{icon}</span>
    <div className="empty-state-title">{title}</div>
    {subtitle && <div className="empty-state-sub">{subtitle}</div>}
    {action}
  </div>
)

export const StatusBadge = ({ status }) => {
  const map = {
    placed: { cls: 'badge-info', label: 'Placed' },
    confirmed: { cls: 'badge-info', label: 'Confirmed' },
    preparing: { cls: 'badge-warning', label: 'Preparing' },
    ready: { cls: 'badge-warning', label: 'Ready' },
    out_for_delivery: { cls: 'badge-ember', label: 'On the Way' },
    delivered: { cls: 'badge-success', label: 'Delivered' },
    cancelled: { cls: 'badge-danger', label: 'Cancelled' },
  }
  const s = map[status] || { cls: 'badge-gray', label: status }
  return <span className={`badge ${s.cls}`}>{s.label}</span>
}

export const StarRating = ({ rating, size = 14 }) => (
  <span style={{ display: 'inline-flex', gap: 1 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} style={{ color: i <= Math.round(rating) ? '#FBBF24' : '#D1D5DB', fontSize: size }}>★</span>
    ))}
  </span>
)

export const VegIndicator = ({ isVeg }) =>
  isVeg ? (
    <span className="veg-indicator" title="Vegetarian"><span className="veg-dot-inner" /></span>
  ) : (
    <span className="non-veg-indicator" title="Non-Veg"><span className="non-veg-dot-inner" /></span>
  )

export const Modal = ({ isOpen, onClose, title, children, maxWidth = 520 }) => {
  if (!isOpen) return null
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth }}>
        <div className="modal-hdr">
          <div className="modal-title">{title}</div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

export const Switch = ({ on, onClick }) => (
  <button className={`switch ${on ? 'on' : ''}`} onClick={onClick} />
)
