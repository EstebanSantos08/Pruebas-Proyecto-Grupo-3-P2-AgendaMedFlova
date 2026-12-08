import { Request, Response, NextFunction } from 'express';
import { verificarToken, JwtPayload } from '../utils/jwt';
import { UsuarioModel } from '../models/usuario.model';

export interface AuthRequest extends Request {
  usuario?: JwtPayload;
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];

    if (!token) {
      res.status(401).json({ error: 'Token no proporcionado' });
      return;
    }

    const revocado = await UsuarioModel.buscarTokenRevocado(token);
    if (revocado) {
      res.status(401).json({ error: 'El token ha sido revocado' });
      return;
    }

    req.usuario = verificarToken(token);
    next();
  } catch (error) {
    console.error('Error en authMiddleware:', error);
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};
