import { Request, Response } from 'express';
import { getDashboardSummaryFromDB } from '../services/dashboard.service';

function normalizePeriod(value: unknown): '30d' | '90d' | '12m' | 'all' {
  const candidate = String(value || '30d');
  if (candidate === '30d' || candidate === '90d' || candidate === '12m' || candidate === 'all') {
    return candidate;
  }
  return '30d';
}

export const getDashboardSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = String(req.query.userId || '');

    if (!userId) {
      res.status(400).json({ message: 'userId is required' });
      return;
    }

    const summary = await getDashboardSummaryFromDB({
      userId,
      period: normalizePeriod(req.query.period),
    });

    res.status(200).json(summary);
  } catch (error) {
    console.error('Error while getting dashboard summary:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
