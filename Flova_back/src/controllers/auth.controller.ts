import { Request, Response } from 'express';
import { UsuarioModel } from '../models/usuario.model';
import { AuthRequest } from '../middlewares/auth.middleware';
import { encriptarPassword, compararPassword } from '../utils/password';
import { generarToken, decodificarToken } from '../utils/jwt';
import { validarCedulaEcuatoriana } from '../utils/validadores';

const formatearUsuario = (usuario: any) => ({
  id: usuario.id,
  cedula: usuario.cedula,
  username: usuario.username,
  nombreCompleto: usuario.nombreCompleto,
  email: usuario.email,
  telefono: usuario.telefono,
  tipoSeguro: usuario.tipoSeguro,
  rol: usuario.rol,
  activo: usuario.activo,
  createdAt: usuario.createdAt,
  updatedAt: usuario.updatedAt,
  ...(usuario.medico
    ? {
        medico: {
          id: usuario.medico.id,
          especialidad: usuario.medico.especialidad,
          numeroLicencia: usuario.medico.numeroLicencia,
          calificacion: Number(usuario.medico.calificacion),
          pacientesAtendidos: usuario.medico.pacientesAtendidos,
        },
      }
    : {}),
});

export const registrar = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cedula, nombreCompleto, email, telefono, tipoSeguro, password } = req.body;

    if (!cedula || !nombreCompleto || !tipoSeguro || !password) {
      res.status(400).json({ error: 'Faltan campos obligatorios' });
      return;
    }

    if (!validarCedulaEcuatoriana(cedula)) {
      res.status(400).json({ error: 'Cédula ecuatoriana inválida' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
      return;
    }

    const usuarioExistente = await UsuarioModel.buscarPorCedula(cedula);
    if (usuarioExistente) {
      res.status(409).json({ error: 'Ya existe un usuario registrado con esta cédula' });
      return;
    }

    if (email) {
      const emailExistente = await UsuarioModel.buscarPorEmail(email);
      if (emailExistente) {
        res.status(409).json({ error: 'Ya existe un usuario registrado con este correo' });
        return;
      }
    }

    const passwordHash = await encriptarPassword(password);
    const usuario = await UsuarioModel.crear({
      cedula,
      username: cedula,
      nombreCompleto,
      email: email || null,
      telefono: telefono || null,
      tipoSeguro,
      password: passwordHash,
      rol: 'paciente',
    });

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      usuario: formatearUsuario(usuario),
    });
  } catch (error: any) {
    console.error('Error en registrar:', error);
    res.status(500).json({ error: error.message || 'Error al registrar usuario' });
  }
};

export const iniciarSesion = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cedula, password } = req.body;

    if (!cedula || !password) {
      res.status(400).json({ error: 'La cédula y la contraseña son requeridas' });
      return;
    }

    const usuario = await UsuarioModel.buscarPorCedulaConPassword(cedula);
    if (!usuario) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const passwordValido = await compararPassword(password, usuario.password);
    if (!passwordValido) {
      res.status(401).json({ error: 'Contraseña incorrecta' });
      return;
    }

    const token = generarToken({
      usuarioId: usuario.id,
      cedula: usuario.cedula,
      rol: usuario.rol,
      nombreCompleto: usuario.nombreCompleto,
    });

    res.json({
      message: 'Inicio de sesión exitoso',
      token,
      usuario: formatearUsuario(usuario),
    });
  } catch (error: any) {
    console.error('Error en iniciarSesion:', error);
    res.status(500).json({ error: error.message || 'Error al iniciar sesión' });
  }
};

export const obtenerPerfil = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const usuarioId = req.usuario!.usuarioId;
    const usuario = await UsuarioModel.buscarPorId(usuarioId);

    if (!usuario) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.json(formatearUsuario(usuario));
  } catch (error: any) {
    console.error('Error en obtenerPerfil:', error);
    res.status(500).json({ error: error.message || 'Error al obtener perfil' });
  }
};

export const cerrarSesion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      const decodificado = decodificarToken(token);
      const expiraEn = decodificado?.exp
        ? new Date(decodificado.exp * 1000)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await UsuarioModel.revocarToken(token, expiraEn);
    }

    res.json({
      message: 'Sesión cerrada exitosamente',
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error en cerrarSesion:', error);
    res.status(500).json({ error: error.message || 'Error al cerrar sesión' });
  }
};
