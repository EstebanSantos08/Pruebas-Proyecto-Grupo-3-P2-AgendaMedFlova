import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

export const requerirRoles = (rolesPermitidos: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const usuario = req.usuario;

    if (!usuario) {
      res.status(401).json({ error: 'No autenticado' });
      return;
    }

    if (usuario.rol === 'admin' || rolesPermitidos.includes(usuario.rol)) {
      next();
      return;
    }

    res.status(403).json({
      error: 'No tienes permiso para acceder a este recurso',
      rolesRequeridos: rolesPermitidos,
      tuRol: usuario.rol,
    });
  };
};
