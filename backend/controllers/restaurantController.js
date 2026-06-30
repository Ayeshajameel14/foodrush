const asyncHandler = require('express-async-handler');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');

// @desc    Get all approved restaurants (with search/filter)
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = asyncHandler(async (req, res) => {
  const { search, category, cuisine, minRating, maxDeliveryFee, sortBy, page = 1, limit = 20 } = req.query;

  const query = { isApproved: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { cuisine: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  if (category) query.categories = { $in: [category] };
  if (cuisine) query.cuisine = { $in: [new RegExp(cuisine, 'i')] };
  if (minRating) query.rating = { $gte: parseFloat(minRating) };
  if (maxDeliveryFee) query.deliveryFee = { $lte: parseFloat(maxDeliveryFee) };

  let sortOption = { createdAt: -1 };
  if (sortBy === 'rating') sortOption = { rating: -1 };
  else if (sortBy === 'deliveryTime') sortOption = { deliveryTime: 1 };
  else if (sortBy === 'deliveryFee') sortOption = { deliveryFee: 1 };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Restaurant.countDocuments(query);
  const restaurants = await Restaurant.find(query).sort(sortOption).skip(skip).limit(parseInt(limit)).populate('owner', 'name email');

  res.json({ success: true, count: restaurants.length, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)), data: restaurants });
});

// @desc    Get featured restaurants
// @route   GET /api/restaurants/featured
// @access  Public
const getFeaturedRestaurants = asyncHandler(async (req, res) => {
  const restaurants = await Restaurant.find({ isApproved: true, isFeatured: true }).limit(6);
  res.json({ success: true, data: restaurants });
});

// @desc    Get single restaurant
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id).populate('owner', 'name email phone');
  if (!restaurant || !restaurant.isApproved) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  res.json({ success: true, data: restaurant });
});

// @desc    Get restaurant menu
// @route   GET /api/restaurants/:id/menu
// @access  Public
const getMenu = asyncHandler(async (req, res) => {
  const items = await MenuItem.find({ restaurant: req.params.id, isAvailable: true }).sort({ isPopular: -1, name: 1 });
  res.json({ success: true, count: items.length, data: items });
});

// @desc    Create restaurant
// @route   POST /api/restaurants
// @access  Private (owner/admin)
const createRestaurant = asyncHandler(async (req, res) => {
  req.body.owner = req.user._id;
  if (req.user.role === 'admin') req.body.isApproved = true;

  const restaurant = await Restaurant.create(req.body);
  res.status(201).json({ success: true, data: restaurant });
});

// @desc    Update restaurant
// @route   PUT /api/restaurants/:id
// @access  Private (owner/admin)
const updateRestaurant = asyncHandler(async (req, res) => {
  let restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) { res.status(404); throw new Error('Restaurant not found'); }

  if (req.user.role !== 'admin' && restaurant.owner.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }

  restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, data: restaurant });
});

// @desc    Delete restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private (admin)
const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) { res.status(404); throw new Error('Restaurant not found'); }
  await MenuItem.deleteMany({ restaurant: req.params.id });
  await restaurant.deleteOne();
  res.json({ success: true, message: 'Restaurant deleted' });
});

// @desc    Get owner's restaurants
// @route   GET /api/restaurants/owner/mine
// @access  Private (owner/admin)
const getMyRestaurants = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { owner: req.user._id };
  const restaurants = await Restaurant.find(query).sort({ createdAt: -1 });
  res.json({ success: true, data: restaurants });
});

// @desc    Add menu item
// @route   POST /api/restaurants/:id/menu
// @access  Private (owner/admin)
const addMenuItem = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) { res.status(404); throw new Error('Restaurant not found'); }
  if (req.user.role !== 'admin' && restaurant.owner.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }

  const item = await MenuItem.create({ ...req.body, restaurant: req.params.id });
  res.status(201).json({ success: true, data: item });
});

// @desc    Update menu item
// @route   PUT /api/restaurants/:id/menu/:itemId
// @access  Private (owner/admin)
const updateMenuItem = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) { res.status(404); throw new Error('Restaurant not found'); }
  if (req.user.role !== 'admin' && restaurant.owner.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }

  const item = await MenuItem.findByIdAndUpdate(req.params.itemId, req.body, { new: true, runValidators: true });
  if (!item) { res.status(404); throw new Error('Menu item not found'); }
  res.json({ success: true, data: item });
});

// @desc    Delete menu item
// @route   DELETE /api/restaurants/:id/menu/:itemId
// @access  Private (owner/admin)
const deleteMenuItem = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) { res.status(404); throw new Error('Restaurant not found'); }
  if (req.user.role !== 'admin' && restaurant.owner.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }

  const item = await MenuItem.findById(req.params.itemId);
  if (!item) { res.status(404); throw new Error('Menu item not found'); }
  await item.deleteOne();
  res.json({ success: true, message: 'Item deleted' });
});

module.exports = { getRestaurants, getFeaturedRestaurants, getRestaurant, getMenu, createRestaurant, updateRestaurant, deleteRestaurant, getMyRestaurants, addMenuItem, updateMenuItem, deleteMenuItem };
