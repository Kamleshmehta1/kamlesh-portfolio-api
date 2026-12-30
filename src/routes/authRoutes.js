import { Router } from 'express';
import { getMe, login } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

const router = Router();
router.post('/login', authLimiter, login);
router.get('/me', requireAuth, getMe);

export default router;
