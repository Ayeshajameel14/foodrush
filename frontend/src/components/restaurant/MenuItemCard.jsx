import { Plus, Minus, Clock, Star } from 'lucide-react'
import { VegIndicator } from '../common/UI'
import { useCart } from '../../context/CartContext'

export default function MenuItemCard({ item, restaurantId, restaurantName }) {
  const { items, addItem, updateQty } = useCart()
  const cartItem = items.find((x) => x._id === item._id)

  return (
    <div className="menu-item-card">
      <div style={{ flexShrink: 0, width: 80, height: 80, borderRadius: 6, overflow: 'hidden', background: 'var(--cream)' }}>
        {item.image && <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => (e.target.style.display = 'none')} />}
      </div>
      <div className="menu-item-info">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
          <span className="menu-item-name">{item.name}</span>
          <VegIndicator isVeg={item.isVeg} />
          {item.isPopular && <span className="badge badge-ember" style={{ fontSize: 10, padding: '1px 6px' }}>Popular</span>}
        </div>
        <div className="menu-item-desc">{item.description}</div>
        <div className="menu-item-meta">
          <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><Star size={12} fill="#FBBF24" color="#FBBF24" /><span>{item.rating}</span></span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><Clock size={12} />{item.prepTime} min</span>
          {item.calories > 0 && <span>{item.calories} cal</span>}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>${item.price.toFixed(2)}</div>
        {cartItem ? (
          <div className="qty-control">
            <button className="qty-btn" onClick={() => updateQty(item._id, cartItem.quantity - 1)}><Minus size={14} /></button>
            <span className="qty-num">{cartItem.quantity}</span>
            <button className="qty-btn" onClick={() => updateQty(item._id, cartItem.quantity + 1)}><Plus size={14} /></button>
          </div>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => addItem(item, restaurantId, restaurantName)}>
            <Plus size={14} /> Add
          </button>
        )}
      </div>
    </div>
  )
}
