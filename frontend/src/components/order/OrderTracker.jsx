import { CheckCircle, Flame, Package, Truck, Home, ClipboardList } from 'lucide-react'

const STEPS = [
  { key: 'placed', label: 'Placed', Icon: ClipboardList },
  { key: 'confirmed', label: 'Confirmed', Icon: CheckCircle },
  { key: 'preparing', label: 'Preparing', Icon: Flame },
  { key: 'ready', label: 'Ready', Icon: Package },
  { key: 'out_for_delivery', label: 'On Way', Icon: Truck },
  { key: 'delivered', label: 'Delivered', Icon: Home },
]
const STATUS_IDX = { placed: 0, confirmed: 1, preparing: 2, ready: 3, out_for_delivery: 4, delivered: 5 }

export default function OrderTracker({ order, compact = false }) {
  const curIdx = STATUS_IDX[order.status] ?? 0

  if (order.status === 'cancelled') {
    return <div style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '12px 16px', borderRadius: 8, textAlign: 'center', fontWeight: 500 }}>✗ Order Cancelled</div>
  }

  return (
    <div>
      <div className="tracker-steps">
        {STEPS.map(({ key, label, Icon }, i) => {
          const done = i < curIdx
          const active = i === curIdx
          return (
            <div key={key} className={`tracker-step ${done ? 'done' : ''} ${active ? 'active' : ''}`} style={{ flex: 1 }}>
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
                {i < STEPS.length - 1 && <div className="tracker-line" style={{ background: done ? 'var(--ember)' : 'var(--border)' }} />}
                <div className="tracker-step-icon">
                  {done ? <CheckCircle size={18} color="white" /> : <Icon size={18} color={active ? 'var(--ember)' : 'var(--slate-light)'} />}
                </div>
              </div>
              {!compact && <div className="tracker-step-label">{label}</div>}
            </div>
          )
        })}
      </div>

      {!compact && order.timeline?.length > 0 && (
        <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--slate)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Timeline</div>
          {[...order.timeline].reverse().map((t, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ember)', marginTop: 5, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{t.message}</div>
                <div style={{ fontSize: 12, color: 'var(--slate)' }}>{new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
