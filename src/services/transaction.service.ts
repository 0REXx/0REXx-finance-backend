import prisma from '../lib/prisma';

type TransactionPayload = {
  title: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  date?: string;
  comment?: string;
  isRecurring?: boolean;
  categoryId?: string | null;
  userId: string;
};

export const createTransactionInDB = async (data: TransactionPayload) => {
  return await prisma.transaction.create({
    data: {
      title: data.title,
      amount: Number(data.amount),
      type: data.type,
      date: data.date ? new Date(data.date) : new Date(),
      comment: data.comment || null,
      isRecurring: data.isRecurring || false,
      categoryId: data.categoryId || null,
      userId: data.userId,
    },
    include: { category: { select: { id: true, name: true, limit: true } } },
  });
};

export const updateTransactionInDB = async (id: string, data: Partial<TransactionPayload>) => {
  return await prisma.transaction.update({
    where: { id },
    data: {
      title: data.title,
      amount: data.amount !== undefined ? Number(data.amount) : undefined,
      type: data.type,
      date: data.date ? new Date(data.date) : undefined,
      comment: data.comment !== undefined ? data.comment || null : undefined,
      categoryId: data.categoryId !== undefined ? data.categoryId || null : undefined,
    },
    include: { category: { select: { id: true, name: true, limit: true } } },
  });
};

export const getTransactionsFromDB = async (userId: string) => {
  return await prisma.transaction.findMany({
    where: { userId },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    include: { category: { select: { id: true, name: true, limit: true } } },
  });
};

export const deleteTransactionFromDB = async (id: string) => {
  return await prisma.transaction.delete({ where: { id } });
};

export const getSummaryFromDB = async (userId: string) => {
  const income = await prisma.transaction.aggregate({ _sum: { amount: true }, where: { userId, type: 'INCOME' } });
  const expense = await prisma.transaction.aggregate({ _sum: { amount: true }, where: { userId, type: 'EXPENSE' } });
  const totalIncome = income._sum.amount || 0;
  const totalExpense = expense._sum.amount || 0;

  return {
    balance: totalIncome - totalExpense,
    totalIncome,
    totalExpense,
  };
};
