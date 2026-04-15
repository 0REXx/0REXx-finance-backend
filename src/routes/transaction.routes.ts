import { Router } from 'express';
import { 
  createTransaction, 
  getTransactions, 
  getSummary, 
  deleteTransaction 
} from '../controllers/transaction.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Пример того, как защитить роуты. 
// Раскомментируй строку ниже, когда реализуешь выдачу токенов при логине.
// В таком случае все запросы к /transactions будут требовать JWT токен.
// router.use(authenticateToken);

// [POST] /api/v1/transactions - Добавить транзакцию
router.post('/', createTransaction);

// [GET] /api/v1/transactions - Получить список транзакций
router.get('/', getTransactions);

// [GET] /api/v1/transactions/summary - Получить баланс (доходы/расходы)
router.get('/summary', getSummary);

// [DELETE] /api/v1/transactions/:id - Удалить транзакцию
router.delete('/:id', deleteTransaction);

export default router;