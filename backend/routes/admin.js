const express = require('express');
const router = express.Router();
const { getStats, getUsers, updateUser, deleteUser, approveRestaurant, rejectRestaurant, toggleFeatured, getAllOrders, getCategories, createCategory } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.put('/restaurants/:id/approve', approveRestaurant);
router.put('/restaurants/:id/reject', rejectRestaurant);
router.put('/restaurants/:id/featured', toggleFeatured);
router.get('/orders', getAllOrders);
router.get('/categories', getCategories);
router.post('/categories', createCategory);

module.exports = router;
