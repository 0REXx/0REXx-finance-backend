import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getBudgetAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.query;

    if (!userId || typeof userId !== 'string') {
      res.status(400).json({ message: 'ID пользователя обязателен' });
      return;
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const categories = await prisma.category.findMany({
      where: { userId, limit: { not: null } },
      include: {
        transactions: {
          where: { type: 'EXPENSE', date: { gte: startOfMonth, lt: startOfNextMonth } },
          select: { amount: true }
        }
      }
    });

    const analytics = categories.map((cat: typeof categories[number]) => {
      const spent = cat.transactions.reduce((sum: number, t: { amount: number }) => sum + t.amount, 0);
      const limit = cat.limit || 0;
      return {
        id: cat.id,
        name: cat.name,
        limit,
        spent,
        isExceeded: spent > limit,
        remaining: Math.max(0, limit - spent)
      };
    });

    res.status(200).json(analytics);
  } catch (error) {
    console.error('Ошибка при расчете бюджета:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};