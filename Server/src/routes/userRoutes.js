// The api end-points starts from /api/users/... 

import { Router } from 'express';
import { body } from 'express-validator';
import {
  getProfile, updateProfile, changePassword,
  getWishlist, addToWishlist, removeFromWishlist,
  getAllUsers, getUsersWithStats, updateUserRole, deleteUser,
} from '../controllers/userController.js';
import protect from '../middleware/authMiddleware.js';
import adminOnly from '../middleware/adminMiddleware.js';
import validate from '../middleware/validateMiddleware.js';

const router = Router();

// ── Profile
router.get('/profile', protect, getProfile);
router.put(
  '/profile',
  protect,
  [
    body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  ],
  validate,
  updateProfile
);
router.put(
  '/password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validate,
  changePassword
);

// ── Wishlist
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist', protect, addToWishlist);
router.delete('/wishlist/:productId', protect, removeFromWishlist);

// ── Admin: user management
router.get('/', protect, adminOnly, getAllUsers);
router.get('/stats', protect, adminOnly, getUsersWithStats);
router.put('/:id/role', protect, adminOnly, updateUserRole);
router.delete('/:id', protect, adminOnly, deleteUser);

export default router;
