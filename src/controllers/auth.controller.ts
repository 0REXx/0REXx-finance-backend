import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { hashPassword, verifyPassword } from '../lib/auth';

function serializeUser(user: {
  id: string;
  email: string;
  name: string | null;
  language: string;
  currency: string;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    language: user.language,
    currency: user.currency,
  };
}

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password.trim() : '';

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required for registration' });
      return;
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      res.status(409).json({ message: 'A user with this email already exists' });
      return;
    }

    const user = await prisma.user.create({
      data: {
        email,
        name: name || null,
        passwordHash: hashPassword(password),
        language: 'en',
        currency: 'USD',
      },
    });

    res.status(201).json(serializeUser(user));
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password.trim() : '';

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    res.status(200).json(serializeUser(user));
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCurrentUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = typeof req.query.userId === 'string' ? req.query.userId : '';

    if (!userId) {
      res.status(400).json({ message: 'userId is required' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, language: true, currency: true },
    });

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateUserPreferences = async (req: Request, res: Response): Promise<void> => {
  try {
    const { language, currency } = req.body as { language?: string; currency?: string };

    const user = await prisma.user.update({
      where: { id: String(req.params.id) },
      data: {
        language: language || undefined,
        currency: currency || undefined,
      },
      select: { id: true, email: true, name: true, language: true, currency: true },
    });

    res.status(200).json(user);
  } catch (error) {
    console.error('Update user preferences error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
