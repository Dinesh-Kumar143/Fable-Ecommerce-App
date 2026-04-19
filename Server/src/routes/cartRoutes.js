import { Router } from 'express';
import { getCart, addToCart, updateCartItem, removeFromCart, clearCart } from '../controllers/cartController.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', protect, getCart);
router.post('/', protect, addToCart);
router.put('/:itemId', protect, updateCartItem);
router.delete('/clear', protect, clearCart);       // must be before /:itemId
router.delete('/:itemId', protect, removeFromCart);

export default router;
