import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  withCredentials: true,
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('fr_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fr_token')
      localStorage.removeItem('fr_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/password', data),
}

export const restaurantAPI = {
  getAll: (params) => API.get('/restaurants', { params }),
  getFeatured: () => API.get('/restaurants/featured'),
  getOne: (id) => API.get(`/restaurants/${id}`),
  getMenu: (id) => API.get(`/restaurants/${id}/menu`),
  getMine: () => API.get('/restaurants/owner/mine'),
  create: (data) => API.post('/restaurants', data),
  update: (id, data) => API.put(`/restaurants/${id}`, data),
  delete: (id) => API.delete(`/restaurants/${id}`),
  addMenuItem: (id, data) => API.post(`/restaurants/${id}/menu`, data),
  updateMenuItem: (id, itemId, data) => API.put(`/restaurants/${id}/menu/${itemId}`, data),
  deleteMenuItem: (id, itemId) => API.delete(`/restaurants/${id}/menu/${itemId}`),
}

export const orderAPI = {
  place: (data) => API.post('/orders', data),
  getMy: (params) => API.get('/orders/my', { params }),
  getOne: (id) => API.get(`/orders/${id}`),
  updateStatus: (id, status) => API.put(`/orders/${id}/status`, { status }),
  cancel: (id) => API.put(`/orders/${id}/cancel`),
  getRestaurantOrders: (restaurantId, params) => API.get(`/orders/restaurant/${restaurantId}`, { params }),
  rate: (id, data) => API.put(`/orders/${id}/rate`, data),
}

export const adminAPI = {
  getStats: () => API.get('/admin/stats'),
  getUsers: (params) => API.get('/admin/users', { params }),
  updateUser: (id, data) => API.put(`/admin/users/${id}`, data),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  approveRestaurant: (id) => API.put(`/admin/restaurants/${id}/approve`),
  rejectRestaurant: (id) => API.put(`/admin/restaurants/${id}/reject`),
  toggleFeatured: (id) => API.put(`/admin/restaurants/${id}/featured`),
  getAllOrders: (params) => API.get('/admin/orders', { params }),
  getCategories: () => API.get('/admin/categories'),
}

export const uploadAPI = {
  image: (formData) => API.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
}

export default API
