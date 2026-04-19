import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder, getMyOrders, getOrderById,
  getAllOrders, updateOrderStatus,
} from '../controllers/orderController.js';
import protect from '../middleware/authMiddleware.js';
import adminOnly from '../middleware/adminMiddleware.js';
import validate from '../middleware/validateMiddleware.js';

const router = Router();

// User routes
router.post(
  '/',
  protect,
  [
    body('items').isArray({ min: 1 }).withMessage('Items array is required'),
    body('shippingAddress.email').isEmail().withMessage('Valid shipping email required'),
    body('shippingAddress.firstName').notEmpty().withMessage('First name required'),
    body('shippingAddress.address').notEmpty().withMessage('Address required'),
    body('shippingAddress.city').notEmpty().withMessage('City required'),
    body('shippingAddress.postalCode').notEmpty().withMessage('Postal code required'),
  ],
  validate,
  createOrder
);
router.get('/mine', protect, getMyOrders);
router.get('/:id', protect, getOrderById);

// Admin routes
router.get('/', protect, adminOnly, getAllOrders);
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

export default router;
