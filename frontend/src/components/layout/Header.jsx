import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Search, ShoppingCart, Bell, User, BarChart2, Shield, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'

const PAGE_NAMES = {
  '/': 'Home', '/browse': 'Browse Restaurants', '/orders': 'My Orders',
  '/track': 'Track Order', '/profile': 'Profile', '/dashboard': 'Dashboard',
  '/admin': 'Admin Panel', '/login': 'Sign In', '/register': 'Create Account',
}

export default function Header() {
  const { user, logout } = useAuth()
  const { count, setIsOpen } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [search, setSearch] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/browse?search=${encodeURIComponent(search.trim())}`)
  }

  const pageTitle = PAGE_NAMES[location.pathname] || 'FoodRush'

  return (
    <div className="top-header">
      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink)', minWidth: 0 }}>{pageTitle}</div>

      <form className="header-search" onSubmit={handleSearch}>
        <span className="search-ico"><Search size={16} /></span>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search restaurants or dishes..." />
      </form>

      <div className="header-actions">
        <button className="header-icon-btn" onClick={() => setIsOpen(true)}>
          <ShoppingCart size={20} />
          {count > 0 && <div className="notif-dot pulse" />}
        </button>
        <button className="header-icon-btn"><Bell size={20} /></button>

        {user ? (
          <div className="dropdown">
            <div className="user-avatar" onClick={() => setShowDropdown(!showDropdown)}>{user.name[0].toUpperCase()}</div>
            {showDropdown && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 49 }} onClick={() => setShowDropdown(false)} />
                <div className="dropdown-menu">
                  <div className="dropdown-item" style={{ cursor: 'default', borderBottom: '1px solid var(--border)', paddingBottom: 10, marginBottom: 4 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{user.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate)' }}>{user.email}</div>
                    </div>
                  </div>
                  <div className="dropdown-item" onClick={() => { navigate('/profile'); setShowDropdown(false) }}><User size={16} />Profile</div>
                  <div className="dropdown-item" onClick={() => { navigate('/orders'); setShowDropdown(false) }}><ShoppingCart size={16} />My Orders</div>
                  {user.role === 'owner' && <div className="dropdown-item" onClick={() => { navigate('/dashboard'); setShowDropdown(false) }}><BarChart2 size={16} />Dashboard</div>}
                  {user.role === 'admin' && <div className="dropdown-item" onClick={() => { navigate('/admin'); setShowDropdown(false) }}><Shield size={16} />Admin Panel</div>}
                  <div className="dropdown-divider" />
                  <div className="dropdown-item danger" onClick={() => { logout(); setShowDropdown(false) }}><LogOut size={16} />Sign Out</div>
                </div>
              </>
            )}
          </div>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>Sign In</button>
        )}
      </div>
    </div>
  )
}
