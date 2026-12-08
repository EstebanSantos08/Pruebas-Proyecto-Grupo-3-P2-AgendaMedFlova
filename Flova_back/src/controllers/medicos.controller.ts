import { Request, Response } from 'express';
import { MedicoModel } from '../models/medico.model';

const formatearMedico = (medico: any) => ({
  id: medico.id,
  usuarioId: medico.usuarioId,
  nombreCompleto: medico.usuario.nombreCompleto,
  cedula: medico.usuario.cedula,
  email: medico.usuario.email,
  telefono: medico.usuario.telefono,
  especialidad: medico.especialidad,
  numeroLicencia: medico.numeroLicencia,
  calificacion: Number(medico.calificacion),
  pacientesAtendidos: medico.pacientesAtendidos,
  horarioAtencion: medico.horariosAtencion.map((h: any) => ({
    diaSemana: h.diaSemana,
    horaInicio: h.horaInicio,
    horaFin: h.horaFin,
  })),
});

export const listarMedicos = async (req: Request, res: Response): Promise<void> => {
  try {
    const especialidad = typeof req.query.especialidad === 'string' ? req.query.especialidad : undefined;
    const medicos = await MedicoModel.listar(especialidad);
    res.json(medicos.map(formatearMedico));
  } catch (error: any) {
    console.error('Error en listarMedicos:', error);
    res.status(500).json({ error: error.message || 'Error al obtener médicos' });
  }
};

export const obtenerMedicoPorId = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const medico = await MedicoModel.buscarPorId(id);

    if (!medico) {
      res.status(404).json({ error: 'Médico no encontrado' });
      return;
    }

    res.json(formatearMedico(medico));
  } catch (error: any) {
    console.error('Error en obtenerMedicoPorId:', error);
    res.status(500).json({ error: error.message || 'Error al obtener médico' });
  }
};

export const listarMedicosPorEspecialidad = async (req: Request, res: Response): Promise<void> => {
  try {
    const { especialidad } = req.params;
    const medicos = await MedicoModel.listar(especialidad);
    res.json(medicos.map(formatearMedico));
  } catch (error: any) {
    console.error('Error en listarMedicosPorEspecialidad:', error);
    res.status(500).json({ error: error.message || 'Error al obtener médicos por especialidad' });
  }
};
