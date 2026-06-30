import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Star, Clock, Truck, Receipt, MapPin, Phone, Mail, Flame } from 'lucide-react'
import { restaurantAPI } from '../services/api'
import MenuItemCard from '../components/restaurant/MenuItemCard'
import { LoadingCenter } from '../components/common/UI'
import { useCart } from '../context/CartContext'

export default function RestaurantPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items, count, subtotal, setIsOpen } = useCart()
  const [restaurant, setRestaurant] = useState(null)
  const [menu, setMenu] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('menu')
  const [activeCategory, setActiveCategory] = useState('all')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rRes, mRes] = await Promise.all([restaurantAPI.getOne(id), restaurantAPI.getMenu(id)])
        setRestaurant(rRes.data.data)
        setMenu(mRes.data.data || [])
      } catch { navigate('/') }
      finally { setLoading(false) }
    }
    fetchData()
  }, [id])

  if (loading) return <LoadingCenter />
  if (!restaurant) return null

  const categories = [...new Set(menu.map((m) => m.category))].filter(Boolean)
  const popular = menu.filter((m) => m.isPopular)
  const filtered = activeCategory === 'all' ? menu : menu.filter((m) => m.category === activeCategory)
  const cartItemCount = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <div>
      <button className="btn btn-ghost" style={{ marginBottom: 16 }} onClick={() => navigate(-1)}>
        <ChevronLeft size={16} /> Back
      </button>

      {/* Cover */}
      <div style={{ borderRadius: 16, overflow: 'hidden', height: 280, marginBottom: 24, position: 'relative' }}>
        {restaurant.coverImage
          ? <img src={restaurant.coverImage} alt={restaurant.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#f0f0f0,#e0e0e0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>🍽️</div>
        }
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(0,0,0,0.72) 0%,transparent 60%)' }} />
        <div style={{ position: 'absolute', bottom: 24, left: 24, color: 'white' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, marginBottom: 4 }}>{restaurant.name}</h1>
          <div style={{ fontSize: 14, opacity: 0.9 }}>{restaurant.cuisine?.join(' · ')}</div>
        </div>
        {!restaurant.isOpen && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 20, fontWeight: 700 }}>
            Restaurant is currently closed
          </div>
        )}
      </div>

      {/* Info bar */}
      <div style={{ display: 'flex', gap: 20, background: 'white', borderRadius: 12, padding: '16px 20px', border: '1px solid var(--border)', marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <Star size={15} fill="#FBBF24" color="#FBBF24" />
          {restaurant.rating > 0 ? restaurant.rating : 'New'}
          <span style={{ fontSize: 13, color: 'var(--slate)', fontWeight: 400 }}>({restaurant.reviewCount?.toLocaleString() || 0})</span>
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14, color: 'var(--slate)' }}><Clock size={15} />{restaurant.deliveryTime} min</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14, color: 'var(--slate)' }}><Truck size={15} />${restaurant.deliveryFee?.toFixed(2)} delivery</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14, color: 'var(--slate)' }}><Receipt size={15} />Min. ${restaurant.minimumOrder?.toFixed(2)}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14, color: 'var(--slate)' }}><MapPin size={15} />{restaurant.address}</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: restaurant.isOpen ? 'var(--success)' : 'var(--danger)', display: 'inline-block' }} />
          <span style={{ fontSize: 13, color: restaurant.isOpen ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>{restaurant.isOpen ? 'Open now' : 'Closed'}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-bar">
        {['menu', 'info'].map((t) => (
          <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'menu' && (
        <div>
          {popular.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Flame size={16} color="var(--ember)" /> Popular Items
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {popular.map((item) => <MenuItemCard key={item._id} item={item} restaurantId={id} restaurantName={restaurant.name} />)}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {['all', ...categories].map((c) => (
              <button key={c} onClick={() => setActiveCategory(c)} style={{ padding: '6px 14px', borderRadius: 99, fontSize: 13, fontWeight: 500, border: `1.5px solid ${activeCategory === c ? 'var(--ember)' : 'var(--border)'}`, background: activeCategory === c ? 'var(--ember)' : 'white', color: activeCategory === c ? 'white' : 'var(--slate)', cursor: 'pointer', transition: 'all 0.2s' }}>
                {c === 'all' ? 'All Items' : c}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((item) => <MenuItemCard key={item._id} item={item} restaurantId={id} restaurantName={restaurant.name} />)}
          </div>
        </div>
      )}

      {activeTab === 'info' && (
        <div className="grid-2">
          <div className="card card-body">
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Contact</h3>
            {[{ Icon: Phone, v: restaurant.phone }, { Icon: Mail, v: restaurant.email }, { Icon: MapPin, v: restaurant.address }].map(({ Icon, v }, i) => v && (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 14, color: 'var(--slate)' }}>
                <Icon size={15} /> {v}
              </div>
            ))}
          </div>
          <div className="card card-body">
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Hours & Status</h3>
            <div style={{ fontSize: 14, color: 'var(--slate)', marginBottom: 8 }}>{restaurant.openingHours?.open} — {restaurant.openingHours?.close}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: restaurant.isOpen ? 'var(--success)' : 'var(--danger)', display: 'inline-block' }} />
              <span style={{ fontSize: 13, color: restaurant.isOpen ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>{restaurant.isOpen ? 'Open now' : 'Currently closed'}</span>
            </div>
          </div>
          <div className="card card-body" style={{ gridColumn: '1/-1' }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>About</h3>
            <p style={{ fontSize: 14, color: 'var(--slate)', lineHeight: 1.7 }}>{restaurant.description}</p>
          </div>
        </div>
      )}

      {/* Floating cart */}
      {cartItemCount > 0 && (
        <div style={{ position: 'sticky', bottom: 20, display: 'flex', justifyContent: 'center', marginTop: 24, zIndex: 10 }}>
          <button className="btn btn-primary" style={{ height: 52, padding: '0 28px', fontSize: 15, borderRadius: 99, boxShadow: '0 4px 20px rgba(255,77,0,0.4)' }} onClick={() => setIsOpen(true)}>
            🛒 View Cart — {cartItemCount} item{cartItemCount !== 1 ? 's' : ''} · ${subtotal.toFixed(2)}
          </button>
        </div>
      )}
    </div>
  )
}
