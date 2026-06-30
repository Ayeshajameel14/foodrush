import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

function AuthLayout({ children, title, subtitle }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)', padding: 20 }}>
      <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: 40, width: '100%', maxWidth: 440, boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, justifyContent: 'center' }}>
          <div style={{ width: 44, height: 44, background: 'var(--ember)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🍔</div>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Food<span style={{ color: 'var(--ember)' }}>Rush</span></div>
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, textAlign: 'center', marginBottom: 6 }}>{title}</h1>
        <p style={{ fontSize: 14, color: 'var(--slate)', textAlign: 'center', marginBottom: 28 }}>{subtitle}</p>
        {children}
      </div>
    </div>
  )
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) { toast.error('Email and password required'); return }
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  const demoLogin = async (email, password) => {
    setLoading(true)
    try { await login(email, password); navigate('/') }
    catch { toast.error('Demo login failed') }
    finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to order delicious food">
      <form onSubmit={submit}>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" autoFocus />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="••••••••" />
        </div>
        <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading} style={{ marginTop: 8 }}>
          {loading ? 'Signing in...' : 'Sign In →'}
        </button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0', color: 'var(--slate-light)', fontSize: 13 }}>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} /><span>or try a demo</span><div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 16 }}>
        {[['Customer', 'jordan@example.com', 'user123'], ['Owner', 'marco@burgerpalace.com', 'owner123'], ['Admin', 'admin@foodrush.com', 'admin123']].map(([l, e, p]) => (
          <button key={l} className="btn btn-secondary btn-sm" onClick={() => demoLogin(e, p)} disabled={loading}>{l}</button>
        ))}
      </div>
      <div style={{ textAlign: 'center', fontSize: 14, color: 'var(--slate)' }}>
        New here? <Link to="/register" style={{ color: 'var(--ember)', fontWeight: 500 }}>Create account</Link>
      </div>
    </AuthLayout>
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', role: 'customer' })
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { toast.error('Name, email and password required'); return }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try { await register(form); navigate('/') }
    catch (err) { toast.error(err.response?.data?.message || 'Registration failed') }
    finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Create account" subtitle="Join thousands of food lovers">
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: 'var(--slate)', marginBottom: 8 }}>I am a...</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 }}>
          {[['customer', '🧑', 'Customer'], ['owner', '👨‍🍳', 'Restaurant Owner']].map(([r, icon, label]) => (
            <div key={r} onClick={() => set('role', r)} style={{ padding: '12px 8px', border: `1.5px solid ${form.role === r ? 'var(--ember)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', textAlign: 'center', cursor: 'pointer', background: form.role === r ? 'rgba(255,77,0,0.05)' : 'white', transition: 'all 0.2s' }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
              <div style={{ fontSize: 12, fontWeight: 500 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
      <form onSubmit={submit}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your full name" autoFocus />
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Min 6 characters" />
        </div>
        <div className="form-group">
          <label className="form-label">Phone (optional)</label>
          <input className="form-input" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+1 555 000 0000" />
        </div>
        <div className="form-group">
          <label className="form-label">Delivery Address (optional)</label>
          <input className="form-input" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="123 Main St, City" />
        </div>
        <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading} style={{ marginTop: 8 }}>
          {loading ? 'Creating...' : 'Create Account →'}
        </button>
      </form>
      <div style={{ textAlign: 'center', fontSize: 14, color: 'var(--slate)', marginTop: 16 }}>
        Already have an account? <Link to="/login" style={{ color: 'var(--ember)', fontWeight: 500 }}>Sign in</Link>
      </div>
    </AuthLayout>
  )
}
