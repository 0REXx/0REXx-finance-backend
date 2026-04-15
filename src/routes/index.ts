import { Router } from 'express';
import { getCurrentUser, loginUser, registerUser, updateUserPreferences } from '../controllers/auth.controller';
import { createTransaction, deleteTransaction, getSummary, getTransactions, updateTransaction } from '../controllers/transaction.controller';
import { createCategory, deleteCategory, getCategories, updateCategory } from '../controllers/category.controller';
import { getBudgetAnalytics } from '../controllers/budget.controller';
import { addFundsToGoal, createGoal, deleteGoal, getGoals, updateGoal } from '../controllers/goal.controller';
import { getAnalytics } from '../controllers/analytics.controller';
import { getDashboardSummary } from '../controllers/dashboard.controller';

const router = Router();

router.post('/auth/register', registerUser);
router.post('/auth/login', loginUser);
router.get('/auth/me', getCurrentUser);
router.patch('/users/:id/preferences', updateUserPreferences);
router.get('/dashboard/summary', getDashboardSummary);
router.get('/analytics', getAnalytics);

router.post('/transactions', createTransaction);
router.get('/transactions', getTransactions);
router.get('/transactions/summary', getSummary);
router.patch('/transactions/:id', updateTransaction);
router.delete('/transactions/:id', deleteTransaction);

router.post('/categories', createCategory);
router.get('/categories', getCategories);
router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/categories/budget', getBudgetAnalytics);

router.post('/goals', createGoal);
router.get('/goals', getGoals);
router.patch('/goals/:id', updateGoal);
router.patch('/goals/:id/add-funds', addFundsToGoal);
router.delete('/goals/:id', deleteGoal);

export default router;
