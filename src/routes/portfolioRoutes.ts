import { Router } from 'express';
import { getPortfolio, updatePortfolio } from '../controllers/portfolioController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/', getPortfolio);
router.put('/', requireAuth, updatePortfolio);

export default router;
