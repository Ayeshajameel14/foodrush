import { useState } from 'react'
import { Shield } from 'lucide-react'
import { Modal } from '../common/UI'

export default function PaymentModal({ isOpen, onClose, totals, onSuccess }) {
  const [step, setStep] = useState('form')
  const [method, setMethod] = useState('card')
  const [card, setCard] = useState({ number: '4242 4242 4242 4242', expiry: '12/27', cvv: '123', name: 'Jordan Lee' })

  const fmtCard = (v) => v.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19)
  const fmtExp = (v) => v.replace(/\D/g, '').replace(/^(\d{2})(\d)/, '$1/$2').slice(0, 5)

  const pay = () => {
    setStep('processing')
    setTimeout(() => setStep('success'), 2200)
    setTimeout(() => { onSuccess(method); setStep('form') }, 2800)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Complete Payment">
      {step === 'processing' ? (
        <div style={{ padding: '40px 0', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 20px' }} />
          <div style={{ fontSize: 16, fontWeight: 500 }}>Processing payment...</div>
          <div style={{ fontSize: 13, color: 'var(--slate)', marginTop: 6 }}>Please wait</div>
        </div>
      ) : step === 'success' ? (
        <div style={{ padding: '40px 0', textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, background: 'var(--success-bg)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>✓</div>
          <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Payment Successful!</div>
          <div style={{ fontSize: 14, color: 'var(--slate)' }}>${totals?.total?.toFixed(2)} charged</div>
        </div>
      ) : (
        <>
          {/* Method tabs */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {[['card', '💳', 'Card'], ['cash', '💵', 'Cash'], ['wallet', '👛', 'Wallet']].map(([m, icon, label]) => (
              <button key={m} onClick={() => setMethod(m)} style={{ flex: 1, height: 44, borderRadius: 8, border: `2px solid ${method === m ? 'var(--ember)' : 'var(--border)'}`, background: method === m ? 'rgba(255,77,0,0.05)' : 'white', color: method === m ? 'var(--ember)' : 'var(--slate)', fontWeight: 500, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.2s' }}>
                {icon} {label}
              </button>
            ))}
          </div>

          {method === 'card' && (
            <>
              <div className="payment-card-visual">
                <div className="card-chip" />
                <div className="card-number-display">{card.number || '•••• •••• •••• ••••'}</div>
                <div className="card-holder-row"><span>{card.name || 'CARD HOLDER'}</span><span>{card.expiry || 'MM/YY'}</span></div>
              </div>
              <div className="form-group">
                <label className="form-label">Card Number</label>
                <input className="form-input" value={card.number} onChange={(e) => setCard({ ...card, number: fmtCard(e.target.value) })} placeholder="1234 5678 9012 3456" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Expiry</label>
                  <input className="form-input" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: fmtExp(e.target.value) })} placeholder="MM/YY" />
                </div>
                <div className="form-group">
                  <label className="form-label">CVV</label>
                  <input className="form-input" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="123" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Cardholder Name</label>
                <input className="form-input" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} placeholder="Name on card" />
              </div>
            </>
          )}
          {method === 'cash' && (
            <div style={{ background: 'var(--warning-bg)', color: 'var(--warning)', padding: 16, borderRadius: 8, fontSize: 14, marginBottom: 16 }}>
              ⚠️ Please keep exact change ready. Driver may not carry change.
            </div>
          )}
          {method === 'wallet' && (
            <div style={{ background: 'var(--info-bg)', color: 'var(--info)', padding: 16, borderRadius: 8, fontSize: 14, marginBottom: 16 }}>
              💳 FoodRush Wallet Balance: $150.00 (Demo)
            </div>
          )}

          {/* Summary */}
          <div style={{ background: 'var(--cream)', borderRadius: 8, padding: '12px 16px', marginBottom: 20 }}>
            {[
              ['Subtotal', totals?.subtotal],
              ...(totals?.discount > 0 ? [['Discount', -totals.discount]] : []),
              ['Delivery', totals?.deliveryFee],
              ['Tax', totals?.tax],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: l === 'Discount' ? 'var(--success)' : 'inherit' }}>
                <span>{l}</span>
                <span>
                  {l === 'Delivery' && v === 0
                    ? <span style={{ color: 'var(--success)' }}>FREE</span>
                    : `${v < 0 ? '-' : ''}$${Math.abs(v ?? 0).toFixed(2)}`}
                </span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 600, borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 4 }}>
              <span>Total</span><span>${totals?.total?.toFixed(2)}</span>
            </div>
          </div>

          <button className="btn btn-primary btn-full" style={{ height: 48, fontSize: 16 }} onClick={pay}>
            Pay ${totals?.total?.toFixed(2)} →
          </button>
          <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--slate-light)', marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Shield size={12} /> Secured by 256-bit SSL · Demo Mode
          </div>
        </>
      )}
    </Modal>
  )
}
