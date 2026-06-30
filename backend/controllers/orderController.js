const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');

let io;
const setIO = (socketIO) => { io = socketIO; };

const PROMOS = {
  FIRST20: { discount: 0.20, type: 'percentage', description: '20% off' },
  SAVE10:  { discount: 0.10, type: 'percentage', description: '10% off' },
  FREESHIP:{ discount: 0,    type: 'freeShipping', description: 'Free delivery' },
};

// Simulate order status progression
const simulateProgress = (orderId, restaurantId) => {
  const steps = [
    { status: 'confirmed',        delay: 6000,  msg: 'Restaurant confirmed your order!' },
    { status: 'preparing',        delay: 15000, msg: 'Chef is preparing your food 👨‍🍳' },
    { status: 'ready',            delay: 35000, msg: 'Your order is ready for pickup!' },
    { status: 'out_for_delivery', delay: 42000, msg: 'Driver is on the way 🛵' },
    { status: 'delivered',        delay: 90000, msg: 'Delivered! Enjoy your meal 🎉' },
  ];

  steps.forEach(({ status, delay, msg }) => {
    setTimeout(async () => {
      const order = await Order.findById(orderId);
      if (!order || order.status === 'cancelled') return;

      order.status = status;
      order.timeline.push({ status, message: msg, timestamp: new Date() });
      await order.save();

      const update = { orderId, status, message: msg, timestamp: new Date() };

      if (io) {
        io.to(`order-${orderId}`).emit('orderStatusUpdate', update);
        io.to(`restaurant-${restaurantId}`).emit('orderUpdate', { ...update, order });
      }
    }, delay);
  });
};

// @desc    Place order
// @route   POST /api/orders
// @access  Private (customer)
const placeOrder = asyncHandler(async (req, res) => {
  const { restaurantId, items, deliveryAddress, paymentMethod, promoCode, specialInstructions } = req.body;

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || !restaurant.isApproved) {
    res.status(404); throw new Error('Restaurant not found');
  }

  // Validate and build items
  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const menuItem = await MenuItem.findById(item.menuItemId);
    if (!menuItem || !menuItem.isAvailable) {
      res.status(400); throw new Error(`Item "${item.name}" is not available`);
    }
    const total = menuItem.price * item.quantity;
    subtotal += total;
    orderItems.push({
      menuItem: menuItem._id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: item.quantity,
      image: menuItem.image,
      specialRequest: item.specialRequest || '',
    });
  }

  if (subtotal < restaurant.minimumOrder) {
    res.status(400);
    throw new Error(`Minimum order is $${restaurant.minimumOrder.toFixed(2)}`);
  }

  // Promo
  let discount = 0;
  let freeShipping = false;
  if (promoCode && PROMOS[promoCode.toUpperCase()]) {
    const promo = PROMOS[promoCode.toUpperCase()];
    if (promo.type === 'percentage') discount = subtotal * promo.discount;
    else if (promo.type === 'freeShipping') freeShipping = true;
  }

  const deliveryFee = freeShipping ? 0 : restaurant.deliveryFee;
  const tax = (subtotal - discount) * 0.08;
  const total = subtotal - discount + deliveryFee + tax;

  const paymentId = `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

  const order = await Order.create({
    customer: req.user._id,
    restaurant: restaurantId,
    items: orderItems,
    subtotal: parseFloat(subtotal.toFixed(2)),
    discount: parseFloat(discount.toFixed(2)),
    deliveryFee: parseFloat(deliveryFee.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    total: parseFloat(total.toFixed(2)),
    deliveryAddress: deliveryAddress || req.user.address,
    paymentMethod: paymentMethod || 'card',
    paymentId,
    paymentStatus: 'paid',
    promoCode: promoCode || '',
    specialInstructions: specialInstructions || '',
    estimatedDelivery: new Date(Date.now() + 45 * 60000),
    timeline: [{ status: 'placed', message: 'Order placed successfully!', timestamp: new Date() }],
  });

  const populated = await order.populate([
    { path: 'customer', select: 'name email phone' },
    { path: 'restaurant', select: 'name address phone' },
  ]);

  if (io) {
    io.to(`restaurant-${restaurantId}`).emit('newOrder', populated);
  }

  simulateProgress(order._id.toString(), restaurantId.toString());

  res.status(201).json({ success: true, data: populated });
});

// @desc    Get my orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { customer: req.user._id };
  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate('restaurant', 'name coverImage address');

  res.json({ success: true, count: orders.length, total, data: orders });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'name email phone')
    .populate('restaurant', 'name address phone coverImage');

  if (!order) { res.status(404); throw new Error('Order not found'); }

  if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }

  res.json({ success: true, data: order });
});

// @desc    Update order status (owner/admin)
// @route   PUT /api/orders/:id/status
// @access  Private (owner/admin)
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];

  if (!validStatuses.includes(status)) {
    res.status(400); throw new Error('Invalid status');
  }

  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  order.status = status;
  order.timeline.push({ status, message: `Order ${status.replace(/_/g, ' ')}`, timestamp: new Date() });
  await order.save();

  if (io) {
    io.to(`order-${order._id}`).emit('orderStatusUpdate', { orderId: order._id, status, timestamp: new Date() });
  }

  res.json({ success: true, data: order });
});

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private (customer)
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
  if (!order) { res.status(404); throw new Error('Order not found'); }

  if (!['placed', 'confirmed'].includes(order.status)) {
    res.status(400); throw new Error('Cannot cancel at this stage');
  }

  order.status = 'cancelled';
  order.timeline.push({ status: 'cancelled', message: 'Order cancelled by customer', timestamp: new Date() });
  await order.save();

  if (io) {
    io.to(`order-${order._id}`).emit('orderStatusUpdate', { orderId: order._id, status: 'cancelled' });
    io.to(`restaurant-${order.restaurant}`).emit('orderCancelled', { orderId: order._id });
  }

  res.json({ success: true, data: order });
});

// @desc    Get restaurant orders (owner)
// @route   GET /api/orders/restaurant/:restaurantId
// @access  Private (owner/admin)
const getRestaurantOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = { restaurant: req.params.restaurantId };
  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate('customer', 'name phone email');

  res.json({ success: true, count: orders.length, total, data: orders });
});

// @desc    Rate order
// @route   PUT /api/orders/:id/rate
// @access  Private (customer)
const rateOrder = asyncHandler(async (req, res) => {
  const { rating, review } = req.body;
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id, status: 'delivered' });
  if (!order) { res.status(404); throw new Error('Order not found or not delivered'); }

  order.rating = rating;
  order.review = review || '';
  await order.save();

  // Update restaurant rating
  const allRatings = await Order.find({ restaurant: order.restaurant, rating: { $exists: true } });
  const avgRating = allRatings.reduce((s, o) => s + o.rating, 0) / allRatings.length;
  await Restaurant.findByIdAndUpdate(order.restaurant, { rating: parseFloat(avgRating.toFixed(1)), reviewCount: allRatings.length });

  res.json({ success: true, data: order });
});

module.exports = { placeOrder, getMyOrders, getOrder, updateOrderStatus, cancelOrder, getRestaurantOrders, rateOrder, setIO };
