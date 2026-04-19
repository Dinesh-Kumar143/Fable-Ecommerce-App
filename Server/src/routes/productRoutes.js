// The api end-points starts from /api/products/... 


import { Router } from 'express';
import { body } from 'express-validator';
import {
  getProducts, getProductById, getCategories,
  getAllProductsAdmin, createProduct, updateProduct, deleteProduct, toggleArchive,
} from '../controllers/productController.js';
import protect from '../middleware/authMiddleware.js';
import adminOnly from '../middleware/adminMiddleware.js';
import validate from '../middleware/validateMiddleware.js';

const router = Router();

const productValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
];

// Public
router.get('/categories', getCategories);
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin only
router.get('/admin/all', protect, adminOnly, getAllProductsAdmin);
router.post('/', protect, adminOnly, productValidation, validate, createProduct);
router.put('/:id', protect, adminOnly, productValidation, validate, updateProduct);
router.patch('/:id/archive', protect, adminOnly, toggleArchive);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
