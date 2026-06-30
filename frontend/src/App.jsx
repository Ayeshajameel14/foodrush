import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import CartPanel from './components/cart/CartPanel'
import PaymentModal from './components/cart/PaymentModal'

import HomePage from './pages/HomePage'
import RestaurantPage from './pages/RestaurantPage'
import { OrdersPage, TrackOrderPage } from './pages/OrderPages'
import DashboardPage from './pages/DashboardPage'
import AdminPage from './pages/AdminPage'
import ProfilePage from './pages/ProfilePage'
import { LoginPage, RegisterPage } from './pages/AuthPages'

import { orderAPI } from './services/api'
import { useCart } from './context/CartContext'
import { useAuth } from './context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

function AppContent() {
  const location = useLocation()
  const { user } = useAuth()
  const cart = useCart()
  const navigate = useNavigate()
  const [paymentData, setPaymentData] = useState(null)

  const isAuthPage = ['/login', '/register'].includes(location.pathname)

  const handleCheckout = (totals) => {
    setPaymentData(totals)
  }

  const handlePaymentSuccess = async (method) => {
    if (!user || !cart.restaurantId) return
    try {
      const orderData = {
        restaurantId: cart.restaurantId,
        items: cart.items.map((item) => ({
          menuItemId: item._id,
          name: item.name,
          quantity: item.quantity,
        })),
        deliveryAddress: user.address || '5 Park Ave, New York',
        paymentMethod: method,
        promoCode: paymentData?.promoCode || '',
        specialInstructions: '',
      }
      const { data } = await orderAPI.place(orderData)
      cart.clearCart()
      setPaymentData(null)
      toast.success('Order placed! 🎉 Tracking has started.')
      navigate(`/track/${data.data._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order')
      setPaymentData(null)
    }
  }

  if (isAuthPage) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    )
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <Header />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/browse" element={<HomePage />} />
            <Route path="/restaurant/:id" element={<RestaurantPage />} />
            <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
            <Route path="/track/:id" element={<ProtectedRoute><TrackOrderPage /></ProtectedRoute>} />
            <Route path="/track" element={<ProtectedRoute><TrackOrderPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute roles={['owner', 'admin']}><DashboardPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          </Routes>
        </div>
      </div>

      <CartPanel onCheckout={handleCheckout} />
      <PaymentModal
        isOpen={!!paymentData}
        onClose={() => setPaymentData(null)}
        totals={paymentData}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppContent />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#1A1A2E',
                color: '#fff',
                fontSize: 14,
                borderRadius: 10,
              },
              success: { iconTheme: { primary: '#16A34A', secondary: '#fff' } },
              error: { iconTheme: { primary: '#DC2626', secondary: '#fff' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </Router>
  )
}
