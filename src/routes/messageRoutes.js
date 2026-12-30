import { Router } from 'express';
import {
  createMessage,
  deleteMessage,
  listMessages,
  toggleMessageRead,
} from '../controllers/messageController.js';
import { requireAuth } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/rateLimit.js';

const router = Router();
router.post('/', contactLimiter, createMessage);
router.get('/', requireAuth, listMessages);
router.patch('/:id/read', requireAuth, toggleMessageRead);
router.delete('/:id', requireAuth, deleteMessage);

export default router;
