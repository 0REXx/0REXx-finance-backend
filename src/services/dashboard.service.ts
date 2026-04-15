import prisma from '../lib/prisma';

type PeriodFilter = '30d' | '90d' | '12m' | 'all';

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

export async function getDashboardSummaryFromDB(input: {
  userId: string;
  period: PeriodFilter;
}) {
  const cutoffDate = getCutoffDate(input.period);

  const [transactions, categories, goals] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        userId: input.userId,
        ...(cutoffDate ? { date: { gte: cutoffDate } } : {}),
      },
      orderBy: { date: 'desc' },
      take: 1000,
    }),
    prisma.category.findMany({
      where: { userId: input.userId },
      orderBy: { name: 'asc' },
    }),
    prisma.goal.findMany({
      where: { userId: input.userId },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const incomeTransactions = transactions.filter((transaction) => transaction.type === 'INCOME');
  const expenseTransactions = transactions.filter((transaction) => transaction.type === 'EXPENSE');
  const income = incomeTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const expenses = expenseTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const balance = income - expenses;
  const savingsRate = income > 0 ? (income - expenses) / income : 0;
  const plannedBudget = categories.reduce((sum, category) => sum + (category.limit ?? 0), 0);
  const goalsProgress = goals.length > 0
    ? goals.reduce((sum, goal) => sum + goal.currentAmount / Math.max(goal.targetAmount, 1), 0) / goals.length
    : 0;

  const topGoal = goals.reduce<typeof goals[number] | null>((best, goal) => {
    if (!best) return goal;
    const bestProgress = best.targetAmount > 0 ? best.currentAmount / best.targetAmount : 0;
    const currentProgress = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0;
    return currentProgress > bestProgress ? goal : best;
  }, null);

  const now = new Date();
  const monthlyTrend = Array.from({ length: 6 }, (_, index) => {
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
    const bucket = monthlyTrend.find((item) => item.key === key);
    if (!bucket) return;
    if (transaction.type === 'INCOME') bucket.income += transaction.amount;
    if (transaction.type === 'EXPENSE') bucket.expenses += transaction.amount;
  });

  const spendingByCategory = categories
    .map((category) => {
      const spent = expenseTransactions
        .filter((transaction) => transaction.categoryId === category.id)
        .reduce((sum, transaction) => sum + transaction.amount, 0);

      return {
        id: category.id,
        name: category.name,
        limit: category.limit ?? 0,
        spent,
      };
    })
    .filter((category) => category.spent > 0 || category.limit > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);

  const latestTransactions = transactions.slice(0, 4).map((transaction) => ({
    id: transaction.id,
    title: transaction.title,
    amount: transaction.amount,
    type: transaction.type,
  }));

  return {
    summary: {
      income,
      expenses,
      balance,
      savingsRate,
      plannedBudget,
      goalsProgress,
      activeGoals: goals.length,
      categoriesWithLimit: categories.length,
      transactionsInView: transactions.length,
    },
    topGoal: topGoal
      ? {
          id: topGoal.id,
          title: topGoal.title,
          targetAmount: topGoal.targetAmount,
          currentAmount: topGoal.currentAmount,
        }
      : null,
    monthlyTrend,
    spendingByCategory,
    latestTransactions,
  };
}
