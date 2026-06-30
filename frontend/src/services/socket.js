import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001'

let socket = null

export const connectSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, { transports: ['websocket'], autoConnect: true })
    socket.on('connect', () => console.log('🔌 Socket connected:', socket.id))
    socket.on('disconnect', () => console.log('❌ Socket disconnected'))
  }
  return socket
}

export const getSocket = () => socket
export const disconnectSocket = () => { if (socket) { socket.disconnect(); socket = null } }
export const trackOrder = (orderId) => { if (socket) socket.emit('trackOrder', orderId) }
export const stopTrackingOrder = (orderId) => { if (socket) socket.emit('leaveOrder', orderId) }
export const joinRestaurant = (restaurantId) => { if (socket) socket.emit('joinRestaurant', restaurantId) }
export const leaveRestaurant = (restaurantId) => { if (socket) socket.emit('leaveRestaurant', restaurantId) }
export const onOrderUpdate = (cb) => { if (socket) socket.on('orderStatusUpdate', cb) }
export const onNewOrder = (cb) => { if (socket) socket.on('newOrder', cb) }
export const offOrderUpdate = () => { if (socket) socket.off('orderStatusUpdate') }
export const offNewOrder = () => { if (socket) socket.off('newOrder') }
