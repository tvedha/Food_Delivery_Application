const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const foodController = require('../controllers/foodController');
const orderController = require('../controllers/orderController');
const adminController = require('../controllers/adminController');

// Middleware for auth
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

// Public Routes
router.get('/foods', foodController.getAllFoods);
router.get('/foods/:id', foodController.getFoodById);
router.get('/categories', foodController.getCategories);

router.post('/orders', orderController.createOrder);
router.get('/orders/:order_number/status', orderController.getOrderStatus);

const authController = require('../controllers/authController');
const customerController = require('../controllers/customerController');
const customerOrderController = require('../controllers/customerOrderController');

// Customer Auth
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// Customer Protected Routes
const customerAuth = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    if (verified.role !== 'customer') throw new Error('Not a customer');
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

router.get('/customer/profile', customerAuth, customerController.getProfile);
router.put('/customer/profile', customerAuth, customerController.updateProfile);
router.get('/customer/addresses', customerAuth, customerController.getAddresses);
router.post('/customer/addresses', customerAuth, customerController.addAddress);
router.put('/customer/addresses/:id', customerAuth, customerController.updateAddress);
router.delete('/customer/addresses/:id', customerAuth, customerController.deleteAddress);

router.get('/customer/dashboard', customerAuth, customerOrderController.getDashboardStats);
router.get('/customer/orders', customerAuth, customerOrderController.getMyOrders);
router.get('/customer/orders/:id/track', customerAuth, customerOrderController.trackOrder);

// Admin Routes
router.post('/admin/login', adminController.login);
router.get('/admin/orders', authMiddleware, adminController.getOrders);
router.get('/admin/orders/:id', authMiddleware, adminController.getOrderDetails);
router.put('/admin/orders/:id/status', authMiddleware, adminController.updateOrderStatus);
router.get('/admin/dashboard', authMiddleware, adminController.getDashboardStats);
router.get('/admin/users', authMiddleware, adminController.getUsers);

module.exports = router;
