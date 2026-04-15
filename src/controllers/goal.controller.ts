import { Request, Response } from 'express';
import * as goalService from '../services/goal.service';

export const createGoal = async (req: Request, res: Response): Promise<void> => {
  try {
    const goal = await goalService.createGoalInDB({
      title: String(req.body.title || '').trim(),
      targetAmount: Number(req.body.targetAmount),
      currentAmount: Number(req.body.currentAmount || 0),
      deadline: req.body.deadline,
      userId: String(req.body.userId),
    });

    res.status(201).json(goal);
  } catch (error) {
    console.error('Ошибка при создании цели:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const getGoals = async (req: Request, res: Response): Promise<void> => {
  try {
    const goals = await goalService.getGoalsFromDB(String(req.query.userId));
    res.status(200).json(goals);
  } catch (error) {
    console.error('Ошибка при получении целей:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const updateGoal = async (req: Request, res: Response): Promise<void> => {
  try {
    const goal = await goalService.updateGoalInDB(String(req.params.id), {
      title: String(req.body.title || '').trim(),
      targetAmount: Number(req.body.targetAmount),
      currentAmount: Number(req.body.currentAmount || 0),
      deadline: req.body.deadline ?? null,
    });

    res.status(200).json(goal);
  } catch (error) {
    console.error('Ошибка при обновлении цели:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const addFundsToGoal = async (req: Request, res: Response): Promise<void> => {
  try {
    const updatedGoal = await goalService.addFundsToGoalInDB(String(req.params.id), req.body.amount);
    res.status(200).json(updatedGoal);
  } catch (error) {
    console.error('Ошибка при пополнении цели:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const deleteGoal = async (req: Request, res: Response): Promise<void> => {
  try {
    await goalService.deleteGoalInDB(String(req.params.id));
    res.status(200).json({ message: 'Цель удалена' });
  } catch (error) {
    console.error('Ошибка при удалении цели:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
