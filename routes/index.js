import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import { imageUpload } from '../middleware/upload.js';
import * as products from '../controllers/productController.js';
import * as orders from '../controllers/orderController.js';
import { login, me } from '../controllers/authController.js';
import { subscribe } from '../controllers/subscriberController.js';
import * as contact from '../controllers/contactController.js';

const router = Router();

// Brute-force protection on login and spam protection on public writes.
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
const publicWriteLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

// Auth
router.post('/auth/login', loginLimiter, login);
router.get('/auth/me', protect, me);

// Products (public reads, admin writes). Specific paths go before /:idOrSlug.
router.get('/products', products.listProducts);
router.get('/products/admin/all', protect, products.listAllProducts);
router.post('/products/upload', protect, imageUpload.single('image'), products.uploadImage);
router.get('/products/:idOrSlug', products.getProduct);
router.post('/products', protect, products.createProduct);
router.put('/products/:id', protect, products.updateProduct);
router.delete('/products/:id', protect, products.deleteProduct);

// Orders
router.post('/orders', publicWriteLimiter, orders.createOrder);
router.get('/orders', protect, orders.listOrders);
router.patch('/orders/:id/status', protect, orders.updateOrderStatus);

// Newsletter
router.post('/subscribers', publicWriteLimiter, subscribe);

// Contact / bulk-order enquiries
router.post('/contact', publicWriteLimiter, contact.sendMessage);
router.get('/contact', protect, contact.listMessages);
router.patch('/contact/:id', protect, contact.toggleHandled);

export default router;
