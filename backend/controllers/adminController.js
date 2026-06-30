const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const Category = require('../models/Category');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private (admin)
const getStats = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalUsers, totalRestaurants, pendingRestaurants,
    totalOrders, todayOrders, revenueResult, todayRevenueResult, recentOrders
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Restaurant.countDocuments(),
    Restaurant.countDocuments({ isApproved: false }),
    Order.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: today } }),
    Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.aggregate([{ $match: { createdAt: { $gte: today }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.find().sort({ createdAt: -1 }).limit(10).populate('customer', 'name').populate('restaurant', 'name'),
  ]);

  const statusCounts = await Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalRestaurants,
      approvedRestaurants: totalRestaurants - pendingRestaurants,
      pendingRestaurants,
      totalOrders,
      todayOrders,
      totalRevenue: revenueResult[0]?.total || 0,
      todayRevenue: todayRevenueResult[0]?.total || 0,
      statusCounts: Object.fromEntries(statusCounts.map(s => [s._id, s.count])),
      recentOrders,
    },
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin)
const getUsers = asyncHandler(async (req, res) => {
  const { role, page = 1, limit = 20 } = req.query;
  const query = role ? { role } : {};
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await User.countDocuments(query);
  const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit));
  res.json({ success: true, count: users.length, total, data: users });
});

// @desc    Update user role
// @route   PUT /api/admin/users/:id
// @access  Private (admin)
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role, isActive: req.body.isActive }, { new: true });
  if (!user) { res.status(404); throw new Error('User not found'); }
  res.json({ success: true, data: user });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
});

// @desc    Approve restaurant
// @route   PUT /api/admin/restaurants/:id/approve
// @access  Private (admin)
const approveRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
  if (!restaurant) { res.status(404); throw new Error('Restaurant not found'); }
  res.json({ success: true, data: restaurant });
});

// @desc    Reject restaurant
// @route   PUT /api/admin/restaurants/:id/reject
// @access  Private (admin)
const rejectRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, { isApproved: false }, { new: true });
  if (!restaurant) { res.status(404); throw new Error('Restaurant not found'); }
  res.json({ success: true, data: restaurant });
});

// @desc    Toggle featured
// @route   PUT /api/admin/restaurants/:id/featured
// @access  Private (admin)
const toggleFeatured = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) { res.status(404); throw new Error('Restaurant not found'); }
  restaurant.isFeatured = !restaurant.isFeatured;
  await restaurant.save();
  res.json({ success: true, data: restaurant });
});

// @desc    Get all orders (admin)
// @route   GET /api/admin/orders
// @access  Private (admin)
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = status ? { status } : {};
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate('customer', 'name email')
    .populate('restaurant', 'name');
  res.json({ success: true, count: orders.length, total, data: orders });
});

// @desc    Get/manage categories
// @route   GET/POST /api/admin/categories
// @access  Private (admin)
const getCategories = asyncHandler(async (req, res) => {
  const cats = await Category.find({ isActive: true });
  res.json({ success: true, data: cats });
});

const createCategory = asyncHandler(async (req, res) => {
  const cat = await Category.create(req.body);
  res.status(201).json({ success: true, data: cat });
});

module.exports = { getStats, getUsers, updateUser, deleteUser, approveRestaurant, rejectRestaurant, toggleFeatured, getAllOrders, getCategories, createCategory };
