import prisma from '../lib/prisma';

type PeriodFilter = '30d' | '90d' | '12m' | 'all';
type TypeFilter = 'all' | 'income' | 'expense';

function getCutoffDate(period: PeriodFilter) {
  if (period === 'all') return null;

  const now = new Date();
  const cutoff = new Date(now);

  if (period === '30d') cutoff.setDate(now.getDate() - 30);
  if (period === '90d') cutoff.setDate(now.getDate() - 90);
  if (period === '12m') cutoff.setMonth(now.getMonth() - 12);

  return cutoff;
}

function getMonthLabel(date: Date) {
  return new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
}

export async function getAnalyticsFromDB(input: {
  userId: string;
  period: PeriodFilter;
  type: TypeFilter;
  categoryId?: string;
}) {
  const cutoffDate = getCutoffDate(input.period);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: input.userId,
      ...(cutoffDate ? { date: { gte: cutoffDate } } : {}),
      ...(input.type === 'all' ? {} : { type: input.type.toUpperCase() as 'INCOME' | 'EXPENSE' }),
      ...(input.categoryId && input.categoryId !== 'all' ? { categoryId: input.categoryId } : {}),
    },
    orderBy: { date: 'desc' },
  });

  const categories = await prisma.category.findMany({
    where: { userId: input.userId },
    orderBy: { name: 'asc' },
  });

  const goals = await prisma.goal.findMany({
    where: { userId: input.userId },
    orderBy: { createdAt: 'desc' },
  });

  const income = transactions.filter((transaction) => transaction.type === 'INCOME').reduce((sum, transaction) => sum + transaction.amount, 0);
  const expenses = transactions.filter((transaction) => transaction.type === 'EXPENSE').reduce((sum, transaction) => sum + transaction.amount, 0);
  const averageTransaction = transactions.length > 0
    ? transactions.reduce((sum, transaction) => sum + transaction.amount, 0) / transactions.length
    : 0;

  const now = new Date();
  const monthlyBuckets = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: getMonthLabel(date),
      income: 0,
      expenses: 0,
    };
  });

  transactions.forEach((transaction) => {
    const date = new Date(transaction.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const bucket = monthlyBuckets.find((item) => item.key === key);
    if (!bucket) return;

    if (transaction.type === 'INCOME') bucket.income += transaction.amount;
    if (transaction.type === 'EXPENSE') bucket.expenses += transaction.amount;
  });

  const categoryBreakdown = categories
    .map((category) => ({
      id: category.id,
      name: category.name,
      spent: transactions
        .filter((transaction) => transaction.type === 'EXPENSE' && transaction.categoryId === category.id)
        .reduce((sum, transaction) => sum + transaction.amount, 0),
    }))
    .filter((category) => category.spent > 0)
    .sort((a, b) => b.spent - a.spent);

  const topCategory = categoryBreakdown[0] ?? null;
  const goalSummary = goals.map((goal) => ({
    id: goal.id,
    title: goal.title,
    progress: goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0,
    targetAmount: goal.targetAmount,
    currentAmount: goal.currentAmount,
  }));

  return {
    summary: {
      income,
      expenses,
      net: income - expenses,
      averageTransaction,
      transactionsCount: transactions.length,
    },
    monthlyBuckets,
    categoryBreakdown,
    topCategory,
    goalSummary,
  };
}
