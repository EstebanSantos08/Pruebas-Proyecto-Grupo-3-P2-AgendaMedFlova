import { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  code?: string;
  status?: number;
  meta?: { target?: string[] };
}

export const errorMiddleware = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('❌ Error:', err);

  if (err.code === 'P2002') {
    res.status(409).json({
      error: 'Ya existe un registro con estos datos únicos',
      campo: err.meta?.target,
    });
    return;
  }

  if (err.code === 'P2025') {
    res.status(404).json({ error: 'Registro no encontrado' });
    return;
  }

  if (err.name === 'ValidationError') {
    res.status(400).json({
      error: 'Error de validación',
      detalles: err.message,
    });
    return;
  }

  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({ error: 'Token inválido' });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({ error: 'Token expirado' });
    return;
  }

  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
  });
};
