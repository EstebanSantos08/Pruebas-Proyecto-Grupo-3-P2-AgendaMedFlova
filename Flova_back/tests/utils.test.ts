import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  validarAnticipacionMinima,
  validarTiempoCancelacion,
  validarFormatoHora,
  validarFormatoFecha,
  validarCedulaEcuatoriana,
} from '../src/utils/validadores';
import { generarToken, verificarToken, decodificarToken } from '../src/utils/jwt';
import { encriptarPassword, compararPassword } from '../src/utils/password';
import { errorMiddleware } from '../src/middlewares/error.middleware';
import { requerirRoles } from '../src/middlewares/rol.middleware';
import { authMiddleware } from '../src/middlewares/auth.middleware';
import { UsuarioModel } from '../src/models/usuario.model';

function fechaFuturaISO(horas: number): { fecha: string; hora: string } {
  const d = new Date(Date.now() + horas * 3600 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return { fecha: `${y}-${m}-${day}`, hora: `${hh}:${mm}` };
}

function mockRes() {
  const res: any = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe('validadores', () => {
  it('valida anticipación mínima de 12 horas', () => {
    const ok = fechaFuturaISO(20);
    expect(() => validarAnticipacionMinima(ok.fecha, ok.hora)).not.toThrow();

    const muyPronto = fechaFuturaISO(2);
    expect(() => validarAnticipacionMinima(muyPronto.fecha, muyPronto.hora)).toThrow(
      '12 horas de anticipación'
    );
  });

  it('valida tiempo mínimo de cancelación de 24 horas', () => {
    const ok = fechaFuturaISO(30);
    expect(() => validarTiempoCancelacion(ok.fecha, ok.hora)).not.toThrow();

    const muyPronto = fechaFuturaISO(10);
    expect(() => validarTiempoCancelacion(muyPronto.fecha, muyPronto.hora)).toThrow(
      '24 horas de anticipación'
    );
  });

  it('valida formato de hora HH:mm', () => {
    expect(validarFormatoHora('09:30')).toBe(true);
    expect(validarFormatoHora('23:59')).toBe(true);
    expect(validarFormatoHora('25:00')).toBe(false);
    expect(validarFormatoHora('9:30')).toBe(false);
  });

  it('valida formato de fecha YYYY-MM-DD', () => {
    expect(validarFormatoFecha('2026-12-23')).toBe(true);
    expect(validarFormatoFecha('23-12-2026')).toBe(false);
    expect(validarFormatoFecha('2026-99-99')).toBe(false);
  });

  it('valida cédulas ecuatorianas y cédulas de prueba', () => {
    expect(validarCedulaEcuatoriana('admin')).toBe(true);
    expect(validarCedulaEcuatoriana('1234567890')).toBe(true);
    expect(validarCedulaEcuatoriana('1710034065')).toBe(true);
    expect(validarCedulaEcuatoriana('1713175071')).toBe(true);
    expect(validarCedulaEcuatoriana('123')).toBe(false);
    expect(validarCedulaEcuatoriana('0010034065')).toBe(false);
    expect(validarCedulaEcuatoriana('2510034065')).toBe(false);
    expect(validarCedulaEcuatoriana('1770034065')).toBe(false);
    expect(validarCedulaEcuatoriana('1710034069')).toBe(false);
  });
});

describe('jwt y password', () => {
  it('genera, verifica y decodifica JWT', () => {
    const token = generarToken({
      usuarioId: 1,
      cedula: 'admin',
      rol: 'admin',
      nombreCompleto: 'Admin',
    });
    const verificado = verificarToken(token);
    expect(verificado.usuarioId).toBe(1);
    expect(verificado.rol).toBe('admin');

    const decodificado = decodificarToken(token);
    expect(decodificado?.cedula).toBe('admin');
  });

  it('encripta y compara contraseñas con bcrypt', async () => {
    const hash = await encriptarPassword('secreto123');
    expect(hash).not.toBe('secreto123');
    expect(await compararPassword('secreto123', hash)).toBe(true);
    expect(await compararPassword('otra', hash)).toBe(false);
  });
});

describe('middlewares', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('errorMiddleware maneja códigos Prisma, JWT, ValidationError y genéricos', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const next = vi.fn();

    let res = mockRes();
    errorMiddleware({ name: 'Error', message: 'dup', code: 'P2002', meta: { target: ['cedula'] } }, {} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(409);

    res = mockRes();
    errorMiddleware({ name: 'Error', message: 'not found', code: 'P2025' }, {} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(404);

    res = mockRes();
    errorMiddleware({ name: 'ValidationError', message: 'campo inválido' }, {} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(400);

    res = mockRes();
    errorMiddleware({ name: 'JsonWebTokenError', message: 'bad' }, {} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);

    res = mockRes();
    errorMiddleware({ name: 'TokenExpiredError', message: 'exp' }, {} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);

    res = mockRes();
    errorMiddleware({ name: 'Error', message: 'boom', status: 503 }, {} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(503);

    res = mockRes();
    errorMiddleware({ name: 'Error', message: '' }, {} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  it('requerirRoles valida autenticación y permisos', () => {
    const mw = requerirRoles(['paciente']);
    const next = vi.fn();

    let res = mockRes();
    mw({} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);

    res = mockRes();
    mw({ usuario: { usuarioId: 1, rol: 'admin' } } as any, res, next);
    expect(next).toHaveBeenCalledTimes(1);

    res = mockRes();
    mw({ usuario: { usuarioId: 2, rol: 'medico' } } as any, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('authMiddleware valida token ausente, revocado, inválido y válido', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const next = vi.fn();

    let res = mockRes();
    await authMiddleware({ headers: {} } as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);

    const token = generarToken({ usuarioId: 2, cedula: '1234567890', rol: 'paciente', nombreCompleto: 'Juan' });
    vi.spyOn(UsuarioModel, 'buscarTokenRevocado').mockResolvedValueOnce({ id: 1, token, expiraEn: new Date(), createdAt: new Date() });
    res = mockRes();
    await authMiddleware({ headers: { authorization: `Bearer ${token}` } } as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);

    vi.spyOn(UsuarioModel, 'buscarTokenRevocado').mockResolvedValueOnce(null);
    res = mockRes();
    await authMiddleware({ headers: { authorization: 'Bearer token_invalido' } } as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);

    vi.spyOn(UsuarioModel, 'buscarTokenRevocado').mockResolvedValueOnce(null);
    res = mockRes();
    const req: any = { headers: { authorization: `Bearer ${token}` } };
    await authMiddleware(req, res, next);
    expect(req.usuario.usuarioId).toBe(2);
    expect(next).toHaveBeenCalled();
  });
});
