import { Request, Response } from 'express';
import { getAnalyticsFromDB } from '../services/analytics.service';

function normalizePeriod(value: unknown): '30d' | '90d' | '12m' | 'all' {
  const candidate = String(value || '90d');
  if (candidate === '30d' || candidate === '90d' || candidate === '12m' || candidate === 'all') {
    return candidate;
  }
  return '90d';
}

function normalizeType(value: unknown): 'all' | 'income' | 'expense' {
  const candidate = String(value || 'all').toLowerCase();
  if (candidate === 'income' || candidate === 'expense' || candidate === 'all') {
    return candidate;
  }
  return 'all';
}

export const getAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = String(req.query.userId || '');

    if (!userId) {
      res.status(400).json({ message: 'userId is required' });
      return;
    }

    const analytics = await getAnalyticsFromDB({
      userId,
      period: normalizePeriod(req.query.period),
      type: normalizeType(req.query.type),
      categoryId: req.query.categoryId ? String(req.query.categoryId) : undefined,
    });

    res.status(200).json(analytics);
  } catch (error) {
    console.error('Error while getting analytics:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
