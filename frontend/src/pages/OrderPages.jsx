import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, MapPin, CreditCard, Info } from 'lucide-react'
import { orderAPI } from '../services/api'
import { StatusBadge, LoadingCenter, EmptyState } from '../components/common/UI'
import OrderTracker from '../components/order/OrderTracker'
import { trackOrder, onOrderUpdate, offOrderUpdate } from '../services/socket'
import toast from 'react-hot-toast'

export function OrdersPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    setLoading(true)
    orderAPI.getMy(filter !== 'all' ? { status: filter } : {})
      .then(({ data }) => setOrders(data.data || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false))
  }, [filter])

  const cancelOrder = async (id) => {
    if (!window.confirm('Cancel this order?')) return
    try {
      await orderAPI.cancel(id)
      setOrders((prev) => prev.map((o) => o._id === id ? { ...o, status: 'cancelled' } : o))
      toast.success('Order cancelled')
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot cancel') }
  }

  return (
    <div>
      <div className="page-hdr">
        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">Track and manage all your food orders</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {['all', 'placed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: '7px 16px', borderRadius: 99, fontSize: 13, fontWeight: 500, border: `1.5px solid ${filter === s ? 'var(--ember)' : 'var(--border)'}`, background: filter === s ? 'var(--ember)' : 'white', color: filter === s ? 'white' : 'var(--slate)', cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
            {s === 'all' ? 'All' : s === 'out_for_delivery' ? 'On the Way' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <LoadingCenter /> : orders.length === 0 ? (
        <EmptyState icon="📦" title="No orders yet" subtitle="Your order history will appear here"
          action={<button className="btn btn-primary" onClick={() => navigate('/')}>Order Now</button>} />
      ) : (
        <div>
          {orders.map((order) => (
            <div key={order._id} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', marginBottom: 16 }}>
              <div style={{ padding: '16px 20px', background: 'var(--cream)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{order.restaurant?.name || 'Restaurant'}</div>
                  <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
                    #{order._id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  {order.items.map((item, i) => (
                    <span key={i} style={{ background: 'var(--cream)', borderRadius: 99, padding: '4px 12px', fontSize: 13 }}>{item.quantity}× {item.name}</span>
                  ))}
                </div>
                <OrderTracker order={order} compact />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>${order.total.toFixed(2)}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['placed', 'confirmed'].includes(order.status) && (
                      <button className="btn btn-danger btn-sm" onClick={() => cancelOrder(order._id)}>Cancel</button>
                    )}
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/track/${order._id}`)}>
                      <MapPin size={14} /> Track
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function TrackOrderPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) { setLoading(false); return }
    orderAPI.getOne(id)
      .then(({ data }) => setOrder(data.data))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false))

    trackOrder(id)
    onOrderUpdate(({ status, message }) => {
      toast.success(message || `Order ${status}`)
      setOrder((prev) => prev ? {
        ...prev,
        status,
        timeline: [...(prev.timeline || []), { status, message, timestamp: new Date() }]
      } : prev)
    })
    return () => offOrderUpdate()
  }, [id])

  if (loading) return <LoadingCenter />

  if (!order) return (
    <EmptyState icon="🔍" title="Select an order to track" subtitle="Go to My Orders and click Track"
      action={<button className="btn btn-primary" onClick={() => navigate('/orders')}>My Orders</button>} />
  )

  const isActive = ['placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(order.status)
  const eta = order.estimatedDelivery ? Math.max(0, Math.round((new Date(order.estimatedDelivery) - Date.now()) / 60000)) : null

  return (
    <div>
      <button className="btn btn-ghost" style={{ marginBottom: 16 }} onClick={() => navigate('/orders')}>
        <ChevronLeft size={16} /> Back to Orders
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        <div>
          <div className="order-tracker" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>Order Tracking</h2>
              <StatusBadge status={order.status} />
            </div>
            <div style={{ fontSize: 13, color: 'var(--slate)', marginBottom: 20 }}>
              #{order._id.slice(-8).toUpperCase()} · Placed {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>

            {isActive && eta !== null && eta > 0 && (
              <div style={{ background: 'rgba(255,77,0,0.06)', border: '1px solid rgba(255,77,0,0.2)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ember)' }}>{eta}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>minutes away</div>
                  <div style={{ fontSize: 12, color: 'var(--slate)' }}>Est: {new Date(order.estimatedDelivery).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
                <div style={{ marginLeft: 'auto', fontSize: 24 }}>
                  {order.status === 'out_for_delivery' ? '🛵' : order.status === 'delivered' ? '✅' : '⏳'}
                </div>
              </div>
            )}
            <OrderTracker order={order} compact={false} />
          </div>

          <div className="map-placeholder">
            <div style={{ fontSize: 32 }}>🗺️</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Live tracking map</div>
            <div style={{ fontSize: 12 }}>Driver location updates every 30s</div>
            {order.status === 'out_for_delivery' && (
              <div style={{ marginTop: 8, background: 'white', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 500 }}>🛵 Driver is 1.2 km away</div>
            )}
          </div>
        </div>

        <div>
          <div className="card card-body" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Order Summary</h3>
            {order.items.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 10, paddingBottom: 10, borderBottom: i < order.items.length - 1 ? '1px solid var(--cream)' : 'none' }}>
                <div>
                  <span style={{ background: 'var(--ember)', color: 'white', borderRadius: 4, padding: '1px 6px', fontSize: 11, marginRight: 8, fontWeight: 600 }}>{item.quantity}×</span>
                  {item.name}
                </div>
                <span style={{ fontWeight: 500 }}>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              {[['Subtotal', order.subtotal], ...(order.discount > 0 ? [['Discount', -order.discount]] : []), ['Delivery', order.deliveryFee], ['Tax', order.tax]].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: l === 'Discount' ? 'var(--success)' : 'inherit' }}>
                  <span>{l}</span><span>{v < 0 ? '-' : ''}${Math.abs(v).toFixed(2)}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700, borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 4 }}>
                <span>Total</span><span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="card card-body" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Delivery Details</h3>
            <div style={{ fontSize: 14, color: 'var(--slate)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}><MapPin size={15} style={{ flexShrink: 0 }} />{order.deliveryAddress}</div>
              <div style={{ display: 'flex', gap: 8 }}><CreditCard size={15} style={{ flexShrink: 0 }} />{order.paymentMethod === 'card' ? 'Card payment' : order.paymentMethod === 'cash' ? 'Cash on delivery' : 'Wallet'}</div>
              {order.specialInstructions && <div style={{ display: 'flex', gap: 8 }}><Info size={15} style={{ flexShrink: 0 }} />{order.specialInstructions}</div>}
            </div>
          </div>

          {order.restaurant && (
            <div className="card card-body">
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Restaurant</h3>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{order.restaurant.name}</div>
              <div style={{ fontSize: 12, color: 'var(--slate)', marginBottom: 12 }}>{order.restaurant.address}</div>
              <button className="btn btn-secondary w-full" onClick={() => navigate(`/restaurant/${order.restaurant._id}`)}>View Restaurant</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
