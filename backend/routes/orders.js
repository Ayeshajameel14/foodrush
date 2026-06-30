const express = require('express');
const router = express.Router();
const { placeOrder, getMyOrders, getOrder, updateOrderStatus, cancelOrder, getRestaurantOrders, rateOrder } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('customer', 'admin'), placeOrder);
router.get('/my', protect, getMyOrders);
router.get('/restaurant/:restaurantId', protect, authorize('owner', 'admin'), getRestaurantOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('owner', 'admin'), updateOrderStatus);
router.put('/:id/cancel', protect, authorize('customer'), cancelOrder);
router.put('/:id/rate', protect, authorize('customer'), rateOrder);

module.exports = router;
