import { Router } from 'express';
import { createCategory, getCategories } from '../controllers/category.controller';
import { getBudgetAnalytics } from '../controllers/budget.controller';

const router = Router();

router.post('/', createCategory);
router.get('/', getCategories);
router.get('/budget', getBudgetAnalytics); // Можно вынести в budget.routes.ts, но пока оставим тут для компактности

export default router;