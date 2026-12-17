import { Request, Response } from 'express';
import { TerapiaModel } from '../models/terapia.model';

const formatearTerapia = (terapia: any) => ({
  id: terapia.id,
  nombre: terapia.nombre,
  descripcion: terapia.descripcion,
  especialidad: terapia.especialidad,
  duracion: terapia.duracion,
  precio: Number(terapia.precio),
  imagen: terapia.imagen,
  activa: terapia.activa,
  createdAt: terapia.createdAt,
  updatedAt: terapia.updatedAt,
});

export const listarTerapias = async (req: Request, res: Response): Promise<void> => {
  try {
    const especialidad = typeof req.query.especialidad === 'string' ? req.query.especialidad : undefined;
    const activa = req.query.activa !== undefined ? req.query.activa === 'true' : true;

    const terapias = await TerapiaModel.listar({ especialidad, activa });
    res.json(terapias.map(formatearTerapia));
  } catch (error: any) {
    console.error('Error en listarTerapias:', error);
    res.status(500).json({ error: error.message || 'Error al obtener terapias' });
  }
};

export const obtenerTerapiaPorId = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const terapia = await TerapiaModel.buscarPorId(id);

    if (!terapia) {
      res.status(404).json({ error: 'Terapia no encontrada' });
      return;
    }

    res.json(formatearTerapia(terapia));
  } catch (error: any) {
    console.error('Error en obtenerTerapiaPorId:', error);
    res.status(500).json({ error: error.message || 'Error al obtener terapia' });
  }
};

export const crearTerapia = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nombre, descripcion, especialidad, duracion, precio, imagen } = req.body;

    if (!nombre || !descripcion || !especialidad || !duracion || precio === undefined) {
      res.status(400).json({ error: 'Faltan campos obligatorios' });
      return;
    }

    if (Number(duracion) <= 0) {
      res.status(400).json({ error: 'La duración debe ser mayor a 0' });
      return;
    }

    if (Number(precio) < 0) {
      res.status(400).json({ error: 'El precio no puede ser negativo' });
      return;
    }

    const terapia = await TerapiaModel.crear({
      nombre,
      descripcion,
      especialidad,
      duracion: parseInt(duracion, 10),
      precio: parseFloat(precio),
      imagen: imagen || null,
      activa: true,
    });

    res.status(201).json({
      message: 'Terapia creada exitosamente',
      terapia: formatearTerapia(terapia),
    });
  } catch (error: any) {
    console.error('Error en crearTerapia:', error);
    res.status(500).json({ error: error.message || 'Error al crear terapia' });
  }
};

export const actualizarTerapia = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const existente = await TerapiaModel.buscarPorId(id);
    if (!existente) {
      res.status(404).json({ error: 'Terapia no encontrada' });
      return;
    }

    const { nombre, descripcion, especialidad, duracion, precio, imagen, activa } = req.body;

    const terapia = await TerapiaModel.actualizar(id, {
      ...(nombre && { nombre }),
      ...(descripcion && { descripcion }),
      ...(especialidad && { especialidad }),
      ...(duracion && { duracion: parseInt(duracion, 10) }),
      ...(precio !== undefined && { precio: parseFloat(precio) }),
      ...(imagen !== undefined && { imagen }),
      ...(activa !== undefined && { activa }),
    });

    res.json({
      message: 'Terapia actualizada exitosamente',
      terapia: formatearTerapia(terapia),
    });
  } catch (error: any) {
    console.error('Error en actualizarTerapia:', error);
    res.status(500).json({ error: error.message || 'Error al actualizar terapia' });
  }
};

export const eliminarTerapia = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const existente = await TerapiaModel.buscarPorId(id);
    if (!existente) {
      res.status(404).json({ error: 'Terapia no encontrada' });
      return;
    }

    await TerapiaModel.eliminar(id);
    res.json({ message: 'Terapia eliminada exitosamente' });
  } catch (error: any) {
    console.error('Error en eliminarTerapia:', error);
    res.status(500).json({ error: error.message || 'Error al eliminar terapia' });
  }
};
