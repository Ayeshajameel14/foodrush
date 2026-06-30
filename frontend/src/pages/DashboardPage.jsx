import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Eye, Trash2, Edit } from 'lucide-react'
import { restaurantAPI, orderAPI } from '../services/api'
import { StatusBadge, Switch, Modal, EmptyState, LoadingCenter } from '../components/common/UI'
import { joinRestaurant, leaveRestaurant, onNewOrder, offNewOrder } from '../services/socket'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab] = useState('overview')
  const [restaurants, setRestaurants] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddRest, setShowAddRest] = useState(false)
  const [showAddItem, setShowAddItem] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [tick, setTick] = useState(0)

  const stats = {
    revenue: orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    total: orders.length,
    today: orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString()).length,
    active: orders.filter((o) => ['placed', 'confirmed', 'preparing'].includes(o.status)).length,
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: rData } = await restaurantAPI.getMine()
        setRestaurants(rData.data || [])
        if (rData.data?.length) {
          const ordersRes = await Promise.all(rData.data.map((r) => orderAPI.getRestaurantOrders(r._id)))
          const allOrders = ordersRes.flatMap((r) => r.data.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          setOrders(allOrders)
          rData.data.forEach((r) => joinRestaurant(r._id))
        }
      } catch { toast.error('Failed to load dashboard') }
      finally { setLoading(false) }
    }
    fetchData()
    onNewOrder((order) => { toast.success(`New order from ${order.customer?.name || 'customer'}!`); setTick((t) => t + 1) })
    return () => { offNewOrder(); }
  }, [])

  const toggleOpen = async (id, current) => {
    try {
      await restaurantAPI.update(id, { isOpen: !current })
      setRestaurants((prev) => prev.map((r) => r._id === id ? { ...r, isOpen: !current } : r))
      toast.success(!current ? 'Restaurant is now open' : 'Restaurant is now closed')
    } catch { toast.error('Failed to update') }
  }

  const updateOrderStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status)
      setOrders((prev) => prev.map((o) => o._id === orderId ? { ...o, status } : o))
      toast.success('Status updated')
    } catch { toast.error('Failed') }
  }

  const deleteItem = async (restId, itemId) => {
    if (!window.confirm('Delete this item?')) return
    try {
      await restaurantAPI.deleteMenuItem(restId, itemId)
      setTick((t) => t + 1)
      toast.success('Item deleted')
    } catch { toast.error('Failed to delete') }
  }

  if (loading) return <LoadingCenter />

  return (
    <div>
      <div className="page-hdr">
        <h1 className="page-title">Restaurant Dashboard</h1>
        <p className="page-subtitle">Manage your restaurants, menu, and orders</p>
      </div>

      <div className="stats-grid">
        {[['💰', 'Total Revenue', '$' + stats.revenue.toFixed(0)], ['📦', 'Total Orders', stats.total], ["📅", "Today's Orders", stats.today], ['⚡', 'Active Orders', stats.active]].map(([icon, label, value]) => (
          <div key={label} className="stat-card">
            <div className="stat-card-icon">{icon}</div>
            <div className="stat-card-label">{label}</div>
            <div className="stat-card-value">{value}</div>
          </div>
        ))}
      </div>

      <div className="admin-tabs">
        {['overview', 'orders', 'menu', 'settings'].map((t) => (
          <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div>
          {restaurants.length === 0 ? (
            <EmptyState icon="🏪" title="No restaurants yet" subtitle="Create your first restaurant listing"
              action={<button className="btn btn-primary" onClick={() => setShowAddRest(true)}>+ Add Restaurant</button>} />
          ) : (
            <div className="grid-2" style={{ marginBottom: 24 }}>
              {restaurants.map((rest) => (
                <div key={rest._id} className="card card-body">
                  <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
                    <div style={{ width: 56, height: 56, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'var(--cream)' }}>
                      {rest.coverImage && <img src={rest.coverImage} alt={rest.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 2 }}>{rest.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate)' }}>{rest.cuisine?.join(' · ')}</div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                        <span className={`badge ${rest.isApproved ? 'badge-success' : 'badge-warning'}`}>{rest.isApproved ? 'Approved' : 'Pending'}</span>
                        <span className={`badge ${rest.isOpen ? 'badge-success' : 'badge-danger'}`}>{rest.isOpen ? 'Open' : 'Closed'}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => toggleOpen(rest._id, rest.isOpen)}>
                      {rest.isOpen ? 'Close' : 'Open'} Restaurant
                    </button>
                    <button className="btn btn-outline btn-sm" onClick={() => navigate(`/restaurant/${rest._id}`)}>
                      <Eye size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button className="btn btn-primary" onClick={() => setShowAddRest(true)} style={{ marginBottom: 24 }}>
            <Plus size={16} /> Add Restaurant
          </button>

          {stats.active > 0 && (
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>⚡ Active Orders</h3>
              <div className="table-container">
                {orders.filter((o) => ['placed', 'confirmed', 'preparing'].includes(o.status)).map((order) => (
                  <div key={order._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--cream)' }}>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{order.customer?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate)' }}>{order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ').slice(0, 50)}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontWeight: 600 }}>${order.total.toFixed(2)}</span>
                      <StatusBadge status={order.status} />
                      <select style={{ height: 32, padding: '0 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13 }} value={order.status} onChange={(e) => updateOrderStatus(order._id, e.target.value)}>
                        {['placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'orders' && (
        <div className="table-container">
          <table className="data-table">
            <thead><tr>{['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Action'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {orders.length === 0
                ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--slate)' }}>No orders yet</td></tr>
                : orders.map((o) => (
                  <tr key={o._id}>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12, background: 'var(--cream)', padding: '2px 8px', borderRadius: 4 }}>#{o._id.slice(-8).toUpperCase()}</span></td>
                    <td><div style={{ fontWeight: 500 }}>{o.customer?.name}</div><div style={{ fontSize: 12, color: 'var(--slate)' }}>{new Date(o.createdAt).toLocaleDateString()}</div></td>
                    <td style={{ fontSize: 13 }}>{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ').slice(0, 40)}</td>
                    <td><span style={{ fontWeight: 600 }}>${o.total.toFixed(2)}</span></td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>
                      <select style={{ height: 32, padding: '0 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13 }} value={o.status} onChange={(e) => updateOrderStatus(o._id, e.target.value)}>
                        {['placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'menu' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontSize: 14, color: 'var(--slate)' }}>Manage your menu items</div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddItem(true)}><Plus size={14} /> Add Item</button>
          </div>
          {restaurants.map((rest) => (
            <div key={rest._id}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, marginTop: 16 }}>{rest.name}</div>
              <MenuItemsForRestaurant restaurantId={rest._id} tick={tick} onEdit={setEditItem} onDelete={(itemId) => deleteItem(rest._id, itemId)} />
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div style={{ maxWidth: 500 }}>
          {restaurants.map((rest) => (
            <RestaurantSettingsCard key={rest._id} restaurant={rest} onUpdate={(updated) => setRestaurants((prev) => prev.map((r) => r._id === rest._id ? updated : r))} />
          ))}
        </div>
      )}

      {showAddRest && <AddRestaurantModal onClose={() => setShowAddRest(false)} onSave={(newRest) => { setRestaurants((p) => [...p, newRest]); setShowAddRest(false) }} />}
      {(showAddItem || editItem) && <AddEditItemModal item={editItem} restaurants={restaurants} onClose={() => { setShowAddItem(false); setEditItem(null) }} onSave={() => { setTick((t) => t + 1); setShowAddItem(false); setEditItem(null) }} />}
    </div>
  )
}

function MenuItemsForRestaurant({ restaurantId, tick, onEdit, onDelete }) {
  const [items, setItems] = useState([])
  useEffect(() => {
    restaurantAPI.getMenu(restaurantId).then(({ data }) => setItems(data.data || [])).catch(() => {})
  }, [restaurantId, tick])
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((item) => (
        <div key={item._id} className="menu-item-card">
          <div style={{ width: 64, height: 64, borderRadius: 6, overflow: 'hidden', background: 'var(--cream)', flexShrink: 0 }}>
            {item.image && <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
            <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>{item.description?.slice(0, 60)}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ember)', marginTop: 4 }}>${item.price?.toFixed(2)}</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-ghost btn-icon" onClick={() => onEdit(item)}><Edit size={16} /></button>
            <button className="btn btn-danger btn-sm" onClick={() => onDelete(item._id)}><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  )
}

function RestaurantSettingsCard({ restaurant, onUpdate }) {
  const [form, setForm] = useState({ deliveryTime: restaurant.deliveryTime, deliveryFee: restaurant.deliveryFee, minimumOrder: restaurant.minimumOrder })
  const save = async () => {
    try {
      const { data } = await restaurantAPI.update(restaurant._id, form)
      onUpdate(data.data)
      toast.success('Settings saved!')
    } catch { toast.error('Failed to save') }
  }
  return (
    <div className="card card-body" style={{ marginBottom: 16 }}>
      <h3 style={{ fontWeight: 600, fontSize: 15, marginBottom: 16 }}>{restaurant.name} — Settings</h3>
      <div className="form-group"><label className="form-label">Delivery Time (e.g. 30-45)</label><input className="form-input" value={form.deliveryTime} onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group"><label className="form-label">Delivery Fee ($)</label><input className="form-input" type="number" step="0.01" value={form.deliveryFee} onChange={(e) => setForm({ ...form, deliveryFee: parseFloat(e.target.value) })} /></div>
        <div className="form-group"><label className="form-label">Min Order ($)</label><input className="form-input" type="number" step="0.01" value={form.minimumOrder} onChange={(e) => setForm({ ...form, minimumOrder: parseFloat(e.target.value) })} /></div>
      </div>
      <button className="btn btn-primary btn-sm" onClick={save}>Save Settings</button>
    </div>
  )
}

function AddRestaurantModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name: '', description: '', cuisine: '', address: '', phone: '', email: '', deliveryTime: '30-45', deliveryFee: 2.99, minimumOrder: 15, coverImage: '' })
  const submit = async () => {
    if (!form.name || !form.description) { toast.error('Name and description required'); return }
    try {
      const { data } = await restaurantAPI.create({ ...form, cuisine: form.cuisine.split(',').map((s) => s.trim()).filter(Boolean), categories: [], tags: [] })
      toast.success('Restaurant submitted for approval!')
      onSave(data.data)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }
  return (
    <Modal isOpen title="Add Restaurant" onClose={onClose}>
      {[['name', 'Restaurant Name', 'input'], ['description', 'Description', 'textarea'], ['cuisine', 'Cuisine (comma separated)', 'input'], ['address', 'Address', 'input'], ['phone', 'Phone', 'input'], ['email', 'Email', 'input'], ['coverImage', 'Cover Image URL', 'input']].map(([k, l, type]) => (
        <div key={k} className="form-group">
          <label className="form-label">{l}</label>
          {type === 'textarea'
            ? <textarea className="form-input form-textarea" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            : <input className="form-input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}
        </div>
      ))}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
        <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Time</label><input className="form-input" value={form.deliveryTime} onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })} /></div>
        <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Fee ($)</label><input className="form-input" type="number" step="0.01" value={form.deliveryFee} onChange={(e) => setForm({ ...form, deliveryFee: parseFloat(e.target.value) })} /></div>
        <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Min ($)</label><input className="form-input" type="number" step="0.01" value={form.minimumOrder} onChange={(e) => setForm({ ...form, minimumOrder: parseFloat(e.target.value) })} /></div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit}>Submit for Approval</button>
      </div>
    </Modal>
  )
}

function AddEditItemModal({ item, restaurants, onClose, onSave }) {
  const [restId, setRestId] = useState(item?.restaurant || restaurants[0]?._id || '')
  const [form, setForm] = useState({ name: item?.name || '', description: item?.description || '', price: item?.price || '', category: item?.category || 'Burgers', image: item?.image || '', isVeg: item?.isVeg || false, calories: item?.calories || '', prepTime: item?.prepTime || 15 })
  const submit = async () => {
    if (!form.name || !form.price) { toast.error('Name and price required'); return }
    try {
      if (item) { await restaurantAPI.updateMenuItem(item.restaurant, item._id, { ...form, price: parseFloat(form.price) }); toast.success('Item updated!') }
      else { await restaurantAPI.addMenuItem(restId, { ...form, price: parseFloat(form.price) }); toast.success('Item added!') }
      onSave()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }
  return (
    <Modal isOpen title={item ? 'Edit Item' : 'Add Menu Item'} onClose={onClose}>
      {!item && (<div className="form-group"><label className="form-label">Restaurant</label><select className="form-input form-select" value={restId} onChange={(e) => setRestId(e.target.value)}>{restaurants.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}</select></div>)}
      <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div className="form-group"><label className="form-label">Description</label><textarea className="form-input form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group"><label className="form-label">Price ($)</label><input className="form-input" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
        <div className="form-group"><label className="form-label">Category</label><input className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group"><label className="form-label">Calories</label><input className="form-input" type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} /></div>
        <div className="form-group"><label className="form-label">Prep Time (min)</label><input className="form-input" type="number" value={form.prepTime} onChange={(e) => setForm({ ...form, prepTime: e.target.value })} /></div>
      </div>
      <div className="form-group"><label className="form-label">Image URL</label><input className="form-input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></div>
      {form.image && <img src={form.image} alt="preview" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 8, marginBottom: 12 }} onError={(e) => e.target.style.display = 'none'} />}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <input type="checkbox" id="isVeg" checked={form.isVeg} onChange={(e) => setForm({ ...form, isVeg: e.target.checked })} style={{ width: 16, height: 16 }} />
        <label htmlFor="isVeg" style={{ fontSize: 14, cursor: 'pointer' }}>Vegetarian / Vegan</label>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit}>{item ? 'Save Changes' : 'Add Item'}</button>
      </div>
    </Modal>
  )
}
