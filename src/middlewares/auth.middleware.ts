import { NextFunction, Request, Response } from 'express';

export interface AuthRequest extends Request {
  user?: { id: string };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    res.status(401).json({ message: 'Нет доступа. Токен не предоставлен.' });
    return;
  }

  // В проекте пока нет полноценной JWT-аутентификации:
  // токены не выпускаются и библиотека для их проверки не подключена.
  // Если middleware включат в роуты раньше времени, ответим явной ошибкой конфигурации.
  res.status(501).json({
    message: 'JWT-аутентификация пока не настроена. Сначала добавьте выдачу и проверку токенов.',
  });

  void req;
  void next;
};
