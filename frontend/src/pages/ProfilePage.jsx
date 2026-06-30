import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { authAPI, orderAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('profile')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user?.role === 'customer') {
      orderAPI.getMy({ limit: 5 }).then(({ data }) => setOrders(data.data || [])).catch(() => {})
    }
  }, [user])

  const saveProfile = async () => {
    setSaving(true)
    try {
      const { data } = await authAPI.updateProfile(form)
      updateUser(data.user)
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update') }
    finally { setSaving(false) }
  }

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    if (pwForm.newPassword.length < 6) { toast.error('Min 6 characters'); return }
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      toast.success('Password changed!')
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const spent = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)

  return (
    <div>
      <div className="page-hdr">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        <div>
          <div className="tabs-bar">
            {['profile', 'security'].map((t) => (
              <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {tab === 'profile' && (
            <div className="card card-body">
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Personal Details</h3>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" value={user?.email} readOnly style={{ background: 'var(--cream)', color: 'var(--slate)' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 000 0000" />
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Address</label>
                <textarea className="form-input form-textarea" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Your default delivery address" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
                <button className="btn btn-danger" onClick={() => { if (window.confirm('Sign out?')) logout() }}>Sign Out</button>
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div className="card card-body">
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Change Password</h3>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input className="form-input" type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input className="form-input" type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} placeholder="Min 6 characters" />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input className="form-input" type="password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} />
              </div>
              <button className="btn btn-primary" onClick={changePassword}>Update Password</button>
            </div>
          )}
        </div>

        <div>
          <div className="card card-body" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--midnight)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700 }}>
                {user?.name[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16 }}>{user?.name}</div>
                <div style={{ fontSize: 13, color: 'var(--slate)' }}>{user?.email}</div>
                <div style={{ marginTop: 4 }}>
                  <span className={`badge ${user?.role === 'admin' ? 'badge-danger' : user?.role === 'owner' ? 'badge-warning' : 'badge-info'}`}>{user?.role}</span>
                </div>
              </div>
            </div>
            {user?.role === 'customer' && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                {[['Total Orders', orders.length], ['Delivered', orders.filter((o) => o.status === 'delivered').length], ['Total Spent', '$' + spent.toFixed(2)], ['Member Since', new Date(user?.createdAt).toLocaleDateString([], { month: 'short', year: 'numeric' })]].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, padding: '6px 0', borderBottom: '1px solid var(--cream)' }}>
                    <span style={{ color: 'var(--slate)' }}>{l}</span>
                    <span style={{ fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {orders.length > 0 && (
            <div className="card card-body">
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Recent Orders</h3>
              {orders.slice(0, 3).map((o) => (
                <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--cream)', fontSize: 13 }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>{o.restaurant?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--slate)' }}>{new Date(o.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <span style={{ fontWeight: 600 }}>${o.total.toFixed(2)}</span>
                    <span className={`badge ${o.status === 'delivered' ? 'badge-success' : o.status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: 10 }}>{o.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
