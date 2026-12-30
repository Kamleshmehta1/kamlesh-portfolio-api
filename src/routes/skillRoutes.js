import { Router } from 'express';
import {
  createSkillCategory,
  deleteSkillCategory,
  listSkillCategories,
  updateSkillCategory,
} from '../controllers/skillController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/', listSkillCategories);
router.post('/', requireAuth, createSkillCategory);
router.put('/:id', requireAuth, updateSkillCategory);
router.delete('/:id', requireAuth, deleteSkillCategory);

export default router;
