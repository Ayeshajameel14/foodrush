import { useState } from 'react'
import { X, Plus, Minus, ShoppingCart, Tag } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const PROMOS = {
  FIRST20: { pct: 0.20, label: '20% off your order', flat: false },
  SAVE10: { pct: 0.10, label: '10% off your order', flat: false },
  FREESHIP: { pct: 0, label: 'Free delivery', flat: true },
}

export default function CartPanel({ onCheckout }) {
  const { items, restaurantName, isOpen, setIsOpen, updateQty, clearCart, subtotal } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)

  const deliveryFee = appliedPromo?.flat ? 0 : 2.99
  const discount = appliedPromo ? subtotal * appliedPromo.pct : 0
  const tax = (subtotal - discount) * 0.08
  const total = subtotal - discount + deliveryFee + tax

  const applyPromo = () => {
    const code = promoInput.toUpperCase().trim()
    const p = PROMOS[code]
    if (!p) { toast.error('Invalid promo code'); return }
    setAppliedPromo({ ...p, code })
    setPromoInput('')
    toast.success('Promo applied: ' + p.label)
  }

  const handleCheckout = () => {
    if (!user) { toast.error('Please sign in to checkout'); navigate('/login'); return }
    setIsOpen(false)
    onCheckout({ subtotal, discount, deliveryFee, tax, total, promoCode: appliedPromo?.code || '' })
  }

  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(false)} />
      <div className={`cart-panel ${isOpen ? 'open' : ''}`}>
        <div className="cart-hdr">
          <div>
            <div className="cart-hdr-title">Your Cart</div>
            {restaurantName && <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>{restaurantName}</div>}
          </div>
          <button className="btn btn-ghost btn-icon" onClick={() => setIsOpen(false)}><X size={20} /></button>
        </div>

        {items.length === 0 ? (
          <div className="empty-state" style={{ flex: 1 }}>
            <span className="empty-state-icon" style={{ display: 'flex', justifyContent: 'center' }}><ShoppingCart size={48} strokeWidth={1} /></span>
            <div className="empty-state-title">Your cart is empty</div>
            <div className="empty-state-sub">Add items from a restaurant to get started</div>
            <button className="btn btn-primary" onClick={() => { setIsOpen(false); navigate('/browse') }}>Browse Restaurants</button>
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {items.map((item) => (
                <div key={item._id} className="cart-item-row">
                  <div style={{ width: 56, height: 56, borderRadius: 6, overflow: 'hidden', background: 'var(--cream)', flexShrink: 0 }}>
                    {item.image && <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => (e.target.style.display = 'none')} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{item.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--slate)' }}>${(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button className="cart-item-qty-btn" onClick={() => updateQty(item._id, item.quantity - 1)}><Minus size={12} /></button>
                    <span style={{ fontSize: 14, fontWeight: 500, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                    <button className="cart-item-qty-btn" onClick={() => updateQty(item._id, item.quantity + 1)}><Plus size={12} /></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-ftr">
              <div className="promo-row">
                <input placeholder="Promo code (FIRST20, SAVE10, FREESHIP)" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyPromo()} />
                <button className="btn btn-outline btn-sm" onClick={applyPromo}>Apply</button>
              </div>
              {appliedPromo && (
                <div style={{ background: 'var(--success-bg)', color: 'var(--success)', padding: '8px 12px', borderRadius: 6, fontSize: 13, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><Tag size={12} style={{ marginRight: 4 }} />✓ {appliedPromo.label}</span>
                  <button onClick={() => setAppliedPromo(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--success)', fontSize: 18 }}>×</button>
                </div>
              )}
              <div className="cart-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              {discount > 0 && <div className="cart-row" style={{ color: 'var(--success)' }}><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
              <div className="cart-row"><span>Delivery</span><span>{deliveryFee === 0 ? <span style={{ color: 'var(--success)' }}>FREE</span> : `$${deliveryFee.toFixed(2)}`}</span></div>
              <div className="cart-row"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
              <div className="cart-row total-row"><span>Total</span><span>${total.toFixed(2)}</span></div>
              <button className="btn btn-primary btn-full" style={{ marginTop: 14, height: 48, fontSize: 16 }} onClick={handleCheckout}>Checkout — ${total.toFixed(2)}</button>
              <button className="btn btn-ghost btn-full" style={{ marginTop: 8, fontSize: 13, color: 'var(--danger)' }} onClick={() => { clearCart(); setAppliedPromo(null) }}>Clear Cart</button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
