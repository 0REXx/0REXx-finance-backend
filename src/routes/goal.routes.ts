import { Router } from 'express';
import { createGoal, getGoals, addFundsToGoal } from '../controllers/goal.controller';

const router = Router();

router.post('/', createGoal);
router.get('/', getGoals);
router.patch('/:id/add-funds', addFundsToGoal);

export default router;