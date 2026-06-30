import { useState, useEffect } from 'react'
import { Shield, Eye, Trash2, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { adminAPI, restaurantAPI } from '../services/api'
import { StatusBadge, Switch, LoadingCenter } from '../components/common/UI'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [restaurants, setRestaurants] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [sRes, uRes, rRes, oRes] = await Promise.all([
          adminAPI.getStats(),
          adminAPI.getUsers(),
          restaurantAPI.getAll({ limit: 100 }),
          adminAPI.getAllOrders(),
        ])
        setStats(sRes.data.data)
        setUsers(uRes.data.data || [])
        setRestaurants(rRes.data.data || [])
        setOrders(oRes.data.data || [])
      } catch { toast.error('Failed to load admin data') }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [])

  const approveRest = async (id) => {
    try {
      await adminAPI.approveRestaurant(id)
      setRestaurants((prev) => prev.map((r) => r._id === id ? { ...r, isApproved: true } : r))
      toast.success('Restaurant approved!')
    } catch { toast.error('Failed') }
  }

  const rejectRest = async (id) => {
    try {
      await adminAPI.rejectRestaurant(id)
      setRestaurants((prev) => prev.map((r) => r._id === id ? { ...r, isApproved: false } : r))
      toast.success('Restaurant suspended')
    } catch { toast.error('Failed') }
  }

  const toggleFeatured = async (id) => {
    try {
      const { data } = await adminAPI.toggleFeatured(id)
      setRestaurants((prev) => prev.map((r) => r._id === id ? { ...r, isFeatured: data.data.isFeatured } : r))
      toast.success(data.data.isFeatured ? 'Added to featured' : 'Removed from featured')
    } catch { toast.error('Failed') }
  }

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return
    try {
      await adminAPI.deleteUser(id)
      setUsers((prev) => prev.filter((u) => u._id !== id))
      toast.success('User deleted')
    } catch { toast.error('Failed') }
  }

  const updateUserRole = async (id, role) => {
    try {
      await adminAPI.updateUser(id, { role })
      setUsers((prev) => prev.map((u) => u._id === id ? { ...u, role } : u))
      toast.success('Role updated')
    } catch { toast.error('Failed') }
  }

  if (loading) return <LoadingCenter />

  const pendingRests = restaurants.filter((r) => !r.isApproved)

  return (
    <div>
      <div className="page-hdr">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: 'var(--midnight)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={18} color="white" />
          </div>
          <div>
            <h1 className="page-title" style={{ margin: 0 }}>Admin Panel</h1>
            <p className="page-subtitle" style={{ margin: 0 }}>FoodRush Platform Management</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { icon: '💰', label: 'Platform Revenue', value: '$' + (stats?.totalRevenue || 0).toFixed(0), color: 'var(--ember)' },
          { icon: '📦', label: 'Total Orders', value: stats?.totalOrders || 0, color: 'var(--info)' },
          { icon: '👥', label: 'Total Customers', value: stats?.totalUsers || 0, color: 'var(--success)' },
          { icon: '⏳', label: 'Pending Approval', value: stats?.pendingRestaurants || 0, color: 'var(--warning)' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-card-icon" style={{ background: s.color + '18', color: s.color }}>{s.icon}</div>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Pending alert */}
      {pendingRests.length > 0 && (
        <div style={{ background: 'var(--warning-bg)', border: '1px solid rgba(217,119,6,0.3)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--warning)', fontWeight: 500, fontSize: 14 }}>
            ⚠️ {pendingRests.length} restaurant{pendingRests.length > 1 ? 's' : ''} waiting for approval
          </span>
          <button className="btn btn-sm" style={{ background: 'var(--warning)', color: 'white' }} onClick={() => setTab('restaurants')}>
            Review Now
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="admin-tabs">
        {['overview', 'restaurants', 'users', 'orders'].map((t) => (
          <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t === 'restaurants' && pendingRests.length > 0 && (
              <span style={{ marginLeft: 6, background: 'var(--warning)', color: 'white', fontSize: 10, fontWeight: 700, padding: '1px 5px', borderRadius: 99 }}>
                {pendingRests.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && stats && (
        <div className="grid-2">
          <div className="card card-body">
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Recent Orders</h3>
            {(stats.recentOrders || []).slice(0, 8).map((o) => (
              <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--cream)', fontSize: 13 }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{o.customer?.name}</div>
                  <div style={{ color: 'var(--slate)', fontSize: 12 }}>{o.restaurant?.name}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontWeight: 600 }}>${o.total.toFixed(2)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>

          <div className="card card-body">
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Platform Summary</h3>
            {[
              ['Total Restaurants', stats.totalRestaurants],
              ['Approved Restaurants', stats.approvedRestaurants],
              ['Pending Approval', stats.pendingRestaurants],
              ['Total Customers', stats.totalUsers],
              ["Today's Orders", stats.todayOrders],
              ['All-time Orders', stats.totalOrders],
              ["Today's Revenue", '$' + (stats.todayRevenue || 0).toFixed(2)],
              ['Total Revenue', '$' + (stats.totalRevenue || 0).toFixed(2)],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--cream)', fontSize: 14 }}>
                <span style={{ color: 'var(--slate)' }}>{l}</span>
                <span style={{ fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RESTAURANTS */}
      {tab === 'restaurants' && (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>{['Restaurant', 'Cuisine', 'Rating', 'Status', 'Featured', 'Actions'].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {restaurants.length === 0
                ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--slate)' }}>No restaurants</td></tr>
                : restaurants.map((rest) => (
                  <tr key={rest._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 6, overflow: 'hidden', background: 'var(--cream)', flexShrink: 0 }}>
                          {rest.coverImage && <img src={rest.coverImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 14 }}>{rest.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--slate)' }}>{rest.address?.slice(0, 30)}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--slate)' }}>{rest.cuisine?.join(', ')}</td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                        <Star size={13} fill="#FBBF24" color="#FBBF24" />
                        {rest.rating > 0 ? rest.rating : 'N/A'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${rest.isApproved ? 'badge-success' : 'badge-warning'}`}>
                        {rest.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <Switch on={rest.isFeatured} onClick={() => toggleFeatured(rest._id)} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {rest.isApproved
                          ? <button className="btn btn-danger btn-sm" onClick={() => rejectRest(rest._id)}>Suspend</button>
                          : <button className="btn btn-primary btn-sm" onClick={() => approveRest(rest._id)}>Approve</button>
                        }
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => navigate(`/restaurant/${rest._id}`)} title="View">
                          <Eye size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>{['User', 'Email', 'Role', 'Joined', 'Actions'].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--midnight)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, flexShrink: 0 }}>
                        {u.name[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--slate)' }}>{u.email}</td>
                  <td>
                    <select
                      style={{ height: 28, padding: '0 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer' }}
                      value={u.role}
                      onChange={(e) => updateUserRole(u._id, e.target.value)}
                    >
                      {['customer', 'owner', 'admin'].map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--slate)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u._id)}>
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>{['Order ID', 'Customer', 'Restaurant', 'Total', 'Status', 'Date'].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {orders.length === 0
                ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--slate)' }}>No orders</td></tr>
                : orders.map((o) => (
                  <tr key={o._id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/track/${o._id}`)}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: 12, background: 'var(--cream)', padding: '2px 8px', borderRadius: 4 }}>
                        #{o._id.slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontSize: 14 }}>{o.customer?.name}</td>
                    <td style={{ fontSize: 14 }}>{o.restaurant?.name}</td>
                    <td><span style={{ fontWeight: 600 }}>${o.total.toFixed(2)}</span></td>
                    <td><StatusBadge status={o.status} /></td>
                    <td style={{ fontSize: 13, color: 'var(--slate)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
