import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Grid, ShoppingBag, MapPin, User, BarChart2, Shield, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'

const NAV = {
  customer: [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/browse', icon: Grid, label: 'Browse' },
    { path: '/orders', icon: ShoppingBag, label: 'My Orders' },
    { path: '/track', icon: MapPin, label: 'Track Order' },
    { path: '/profile', icon: User, label: 'Profile' },
  ],
  owner: [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/dashboard', icon: BarChart2, label: 'Dashboard' },
    { path: '/orders', icon: ShoppingBag, label: 'Orders' },
    { path: '/profile', icon: User, label: 'Profile' },
  ],
  admin: [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/admin', icon: Shield, label: 'Admin Panel' },
    { path: '/orders', icon: ShoppingBag, label: 'All Orders' },
    { path: '/profile', icon: User, label: 'Profile' },
  ],
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const navItems = NAV[user?.role] || NAV.customer
  const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon-box">🍔</div>
        {!collapsed && <div className="logo-text">Food<span>Rush</span></div>}
        <button className="collapse-btn" style={{ marginLeft: 'auto' }} onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <div className="sidebar-nav">
        {!collapsed && <div className="nav-section-label">Navigation</div>}
        {navItems.map(({ path, icon: Icon, label }) => (
          <div key={path} className={`nav-item ${isActive(path) ? 'active' : ''}`} onClick={() => navigate(path)} title={collapsed ? label : ''}>
            <Icon size={20} />
            {!collapsed && <span className="nav-label">{label}</span>}
            {label === 'My Orders' && count > 0 && !collapsed && (
              <span className="nav-badge-count">{count}</span>
            )}
          </div>
        ))}

        {!collapsed && user?.role === 'customer' && (
          <>
            <div className="nav-section-label" style={{ marginTop: 16 }}>Quick Browse</div>
            {[{ e: '🍔', n: 'Burgers' }, { e: '🍕', n: 'Pizza' }, { e: '🍱', n: 'Sushi' }].map((c) => (
              <div key={c.n} className="nav-item" style={{ fontSize: 13 }} onClick={() => navigate(`/browse?category=${c.n}`)}>
                <span style={{ fontSize: 16 }}>{c.e}</span>
                <span className="nav-label">{c.n}</span>
              </div>
            ))}
          </>
        )}
      </div>

      <div className="sidebar-footer">
        {user ? (
          !collapsed ? (
            <div className="sidebar-user">
              <div className="sidebar-user-avatar">{user.name[0].toUpperCase()}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sidebar-user-name">{user.name}</div>
                <div className="sidebar-user-role">{user.role}</div>
              </div>
              <button onClick={logout} title="Sign out" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', padding: 4, borderRadius: 4, display: 'flex' }}>
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="sidebar-user-avatar" style={{ margin: '0 auto' }}>{user.name[0].toUpperCase()}</div>
          )
        ) : (
          !collapsed && <button className="btn btn-primary w-full btn-sm" onClick={() => navigate('/login')}>Sign In</button>
        )}
      </div>
    </div>
  )
}
