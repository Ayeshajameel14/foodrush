import { createContext, useContext, useState, useCallback } from 'react'

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([])
  const [restaurantId, setRestaurantId] = useState(null)
  const [restaurantName, setRestaurantName] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const addItem = useCallback((item, restId, restName) => {
    if (restaurantId && restaurantId !== restId) {
      if (!window.confirm('Your cart has items from another restaurant. Clear and add this item?')) return false
      setItems([]); setRestaurantId(null); setRestaurantName('')
    }
    setRestaurantId(restId)
    setRestaurantName(restName || '')
    setItems((prev) => {
      const existing = prev.find((x) => x._id === item._id)
      if (existing) return prev.map((x) => x._id === item._id ? { ...x, quantity: x.quantity + 1 } : x)
      return [...prev, { ...item, quantity: 1 }]
    })
    return true
  }, [restaurantId])

  const removeItem = useCallback((id) => setItems((prev) => prev.filter((x) => x._id !== id)), [])

  const updateQty = useCallback((id, qty) => {
    if (qty <= 0) { removeItem(id); return }
    setItems((prev) => prev.map((x) => x._id === id ? { ...x, quantity: qty } : x))
  }, [removeItem])

  const clearCart = useCallback(() => {
    setItems([]); setRestaurantId(null); setRestaurantName('')
  }, [])

  const subtotal = items.reduce((s, x) => s + x.price * x.quantity, 0)
  const count = items.reduce((s, x) => s + x.quantity, 0)

  return (
    <CartContext.Provider value={{ items, restaurantId, restaurantName, isOpen, setIsOpen, addItem, removeItem, updateQty, clearCart, subtotal, count }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
