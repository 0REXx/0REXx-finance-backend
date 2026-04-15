import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('🔥 Глобальная ошибка:', err.stack);
  
  res.status(500).json({
    message: 'Что-то пошло не так на сервере',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};