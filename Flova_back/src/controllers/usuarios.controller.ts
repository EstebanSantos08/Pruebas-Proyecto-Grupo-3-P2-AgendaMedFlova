import { Response } from 'express';
import { UsuarioModel } from '../models/usuario.model';
import { AuthRequest } from '../middlewares/auth.middleware';
import { encriptarPassword } from '../utils/password';

const formatearUsuario = (usuario: any) => ({
  ...usuario,
  ...(usuario.medico
    ? {
        medico: {
          ...usuario.medico,
          calificacion: Number(usuario.medico.calificacion),
        },
      }
    : {}),
});

export const listarUsuarios = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const rol = typeof req.query.rol === 'string' ? req.query.rol : undefined;
    const usuarios = await UsuarioModel.listar(rol);
    res.json(usuarios.map(formatearUsuario));
  } catch (error: any) {
    console.error('Error en listarUsuarios:', error);
    res.status(500).json({ error: error.message || 'Error al obtener usuarios' });
  }
};

export const obtenerUsuarioPorId = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const actual = req.usuario!;

    if (actual.rol !== 'admin' && actual.usuarioId !== id) {
      res.status(403).json({ error: 'No tienes permiso para ver este usuario' });
      return;
    }

    const usuario = await UsuarioModel.buscarPorId(id);
    if (!usuario) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.json(formatearUsuario(usuario));
  } catch (error: any) {
    console.error('Error en obtenerUsuarioPorId:', error);
    res.status(500).json({ error: error.message || 'Error al obtener usuario' });
  }
};

export const actualizarUsuario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const actual = req.usuario!;
    const { nombreCompleto, email, telefono, tipoSeguro, rol, password } = req.body;

    if (actual.rol !== 'admin' && actual.usuarioId !== id) {
      res.status(403).json({ error: 'No tienes permiso para modificar este usuario' });
      return;
    }

    if (rol && actual.rol !== 'admin') {
      res.status(403).json({ error: 'Solo los administradores pueden cambiar roles' });
      return;
    }

    const datosActualizar: any = {};
    if (nombreCompleto) datosActualizar.nombreCompleto = nombreCompleto;
    if (email !== undefined) datosActualizar.email = email;
    if (telefono !== undefined) datosActualizar.telefono = telefono;
    if (tipoSeguro) datosActualizar.tipoSeguro = tipoSeguro;
    if (rol && actual.rol === 'admin') datosActualizar.rol = rol;
    if (password) datosActualizar.password = await encriptarPassword(password);

    const usuario = await UsuarioModel.actualizar(id, datosActualizar);

    res.json({
      message: 'Usuario actualizado exitosamente',
      usuario: formatearUsuario(usuario),
    });
  } catch (error: any) {
    console.error('Error en actualizarUsuario:', error);
    res.status(500).json({ error: error.message || 'Error al actualizar usuario' });
  }
};

export const eliminarUsuario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    await UsuarioModel.eliminar(id);
    res.json({ message: 'Usuario eliminado exitosamente' });
  } catch (error: any) {
    console.error('Error en eliminarUsuario:', error);
    res.status(500).json({ error: error.message || 'Error al eliminar usuario' });
  }
};
