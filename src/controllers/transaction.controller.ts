import { Request, Response } from 'express';
import * as transactionService from '../services/transaction.service';

function normalizeType(value: unknown) {
  return String(value).toUpperCase() === 'INCOME' ? 'INCOME' : 'EXPENSE';
}

export const createTransaction = async (req: Request, res: Response): Promise<void> => {
  try {
    const transaction = await transactionService.createTransactionInDB({
      title: String(req.body.title || '').trim(),
      amount: Number(req.body.amount),
      type: normalizeType(req.body.type),
      date: req.body.date,
      comment: req.body.comment,
      isRecurring: req.body.isRecurring,
      categoryId: req.body.categoryId ? String(req.body.categoryId) : null,
      userId: String(req.body.userId),
    });

    res.status(201).json(transaction);
  } catch (error) {
    console.error('Ошибка при создании транзакции:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const updateTransaction = async (req: Request, res: Response): Promise<void> => {
  try {
    const transaction = await transactionService.updateTransactionInDB(String(req.params.id), {
      title: String(req.body.title || '').trim(),
      amount: Number(req.body.amount),
      type: normalizeType(req.body.type),
      date: req.body.date,
      comment: req.body.comment,
      categoryId: req.body.categoryId ? String(req.body.categoryId) : null,
    });

    res.status(200).json(transaction);
  } catch (error) {
    console.error('Ошибка при обновлении транзакции:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const getTransactions = async (req: Request, res: Response): Promise<void> => {
  try {
    const transactions = await transactionService.getTransactionsFromDB(String(req.query.userId));
    res.status(200).json(transactions);
  } catch (error) {
    console.error('Ошибка при получении транзакций:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const getSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const summary = await transactionService.getSummaryFromDB(String(req.query.userId));
    res.status(200).json(summary);
  } catch (error) {
    console.error('Ошибка при получении summary:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const deleteTransaction = async (req: Request, res: Response): Promise<void> => {
  try {
    await transactionService.deleteTransactionFromDB(String(req.params.id));
    res.status(200).json({ message: 'Удалено' });
  } catch (error) {
    console.error('Ошибка при удалении транзакции:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
