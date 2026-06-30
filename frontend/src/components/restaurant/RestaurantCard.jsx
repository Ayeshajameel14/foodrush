import { Clock, Truck, Star } from 'lucide-react'

export default function RestaurantCard({ restaurant, onClick }) {
  return (
    <div className="rest-card" onClick={onClick}>
      <div style={{ position: 'relative' }}>
        {restaurant.coverImage ? (
          <img className="rest-card-img" src={restaurant.coverImage} alt={restaurant.name} onError={(e) => { e.target.style.display = 'none' }} />
        ) : (
          <div className="rest-card-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, background: '#f0f0f0' }}>{restaurant.name[0]}</div>
        )}
        {!restaurant.isOpen && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600, fontSize: 15 }}>Currently Closed</div>
        )}
        {restaurant.isFeatured && (
          <div style={{ position: 'absolute', top: 10, left: 10, background: 'var(--ember)', color: 'white', fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99 }}>★ Featured</div>
        )}
      </div>
      <div className="rest-card-body">
        <div className="rest-card-name">{restaurant.name}</div>
        <div className="rest-card-cuisine">{restaurant.cuisine?.join(' · ')}</div>
        <div className="rest-card-meta">
          <span className="rest-card-rating">
            <Star size={13} fill="#FBBF24" color="#FBBF24" />
            {restaurant.rating > 0 ? restaurant.rating : 'New'}
            <span className="text-slate text-sm" style={{ marginLeft: 2 }}>({restaurant.reviewCount?.toLocaleString() || 0})</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} />{restaurant.deliveryTime} min</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Truck size={13} />${restaurant.deliveryFee?.toFixed(2)}</span>
        </div>
        {restaurant.tags?.length > 0 && (
          <div className="rest-tags">{restaurant.tags.map((t, i) => <span key={i} className="chip">{t}</span>)}</div>
        )}
      </div>
    </div>
  )
}
