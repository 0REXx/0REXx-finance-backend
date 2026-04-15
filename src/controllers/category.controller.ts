import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, limit, userId } = req.body;

    if (!name || !userId) {
      res.status(400).json({ message: 'name и userId обязательны' });
      return;
    }

    const category = await prisma.category.create({
      data: { name: String(name).trim(), limit: limit ? Number(limit) : 0, userId: String(userId) },
    });

    res.status(201).json(category);
  } catch (error) {
    console.error('Ошибка при создании категории:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = String(req.query.userId || '');

    if (!userId) {
      res.status(400).json({ message: 'userId обязателен' });
      return;
    }

    const categories = await prisma.category.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });

    res.status(200).json(categories);
  } catch (error) {
    console.error('Ошибка при получении категорий:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const updateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, limit } = req.body;

    const category = await prisma.category.update({
      where: { id: String(req.params.id) },
      data: {
        name: String(name).trim(),
        limit: Number(limit),
      },
    });

    res.status(200).json(category);
  } catch (error) {
    console.error('Ошибка при обновлении категории:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const categoryId = String(req.params.id);

    const transactionCount = await prisma.transaction.count({
      where: { categoryId },
    });

    if (transactionCount > 0) {
      res.status(409).json({ message: 'Нельзя удалить категорию, пока в ней есть транзакции' });
      return;
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    res.status(200).json({ message: 'Категория удалена' });
  } catch (error) {
    console.error('Ошибка при удалении категории:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
