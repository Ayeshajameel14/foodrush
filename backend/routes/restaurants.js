const express = require('express');
const router = express.Router();
const { getRestaurants, getFeaturedRestaurants, getRestaurant, getMenu, createRestaurant, updateRestaurant, deleteRestaurant, getMyRestaurants, addMenuItem, updateMenuItem, deleteMenuItem } = require('../controllers/restaurantController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getRestaurants);
router.get('/featured', getFeaturedRestaurants);
router.get('/owner/mine', protect, authorize('owner', 'admin'), getMyRestaurants);
router.get('/:id', getRestaurant);
router.get('/:id/menu', getMenu);
router.post('/', protect, authorize('owner', 'admin'), createRestaurant);
router.put('/:id', protect, authorize('owner', 'admin'), updateRestaurant);
router.delete('/:id', protect, authorize('admin'), deleteRestaurant);
router.post('/:id/menu', protect, authorize('owner', 'admin'), addMenuItem);
router.put('/:id/menu/:itemId', protect, authorize('owner', 'admin'), updateMenuItem);
router.delete('/:id/menu/:itemId', protect, authorize('owner', 'admin'), deleteMenuItem);

module.exports = router;
