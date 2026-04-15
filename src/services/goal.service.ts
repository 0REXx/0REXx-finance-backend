import prisma from '../lib/prisma';

type GoalPayload = {
  title: string;
  targetAmount: number;
  currentAmount?: number;
  deadline?: string | null;
  userId: string;
};

export const createGoalInDB = async (data: GoalPayload) => {
  return await prisma.goal.create({
    data: {
      title: data.title,
      targetAmount: Number(data.targetAmount),
      currentAmount: Number(data.currentAmount || 0),
      deadline: data.deadline ? new Date(data.deadline) : null,
      userId: data.userId,
    },
  });
};

export const getGoalsFromDB = async (userId: string) => {
  const goals = await prisma.goal.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });

  return goals.map((goal: typeof goals[number]) => {
    const progressPercent = goal.targetAmount > 0 ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100) : 0;
    return { ...goal, progressPercent: parseFloat(progressPercent.toFixed(1)) };
  });
};

export const updateGoalInDB = async (id: string, data: Partial<GoalPayload>) => {
  return await prisma.goal.update({
    where: { id },
    data: {
      title: data.title,
      targetAmount: data.targetAmount !== undefined ? Number(data.targetAmount) : undefined,
      currentAmount: data.currentAmount !== undefined ? Number(data.currentAmount) : undefined,
      deadline: data.deadline !== undefined ? (data.deadline ? new Date(data.deadline) : null) : undefined,
    },
  });
};

export const addFundsToGoalInDB = async (id: string, amount: number) => {
  return await prisma.goal.update({
    where: { id },
    data: { currentAmount: { increment: Number(amount) } },
  });
};

export const deleteGoalInDB = async (id: string) => {
  return await prisma.goal.delete({
    where: { id },
  });
};
