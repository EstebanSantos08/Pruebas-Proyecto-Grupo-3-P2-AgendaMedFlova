import { Response } from 'express';
import { CitaModel } from '../models/cita.model';
import { MedicoModel } from '../models/medico.model';
import { AuthRequest } from '../middlewares/auth.middleware';
import {
  validarAnticipacionMinima,
  validarTiempoCancelacion,
  validarFormatoHora,
  validarFormatoFecha,
} from '../utils/validadores';

const formatearCita = (cita: any) => ({
  id: cita.id,
  pacienteId: cita.pacienteId,
  medicoId: cita.medicoId,
  terapiaId: cita.terapiaId,
  fecha: cita.fecha instanceof Date ? cita.fecha.toISOString().split('T')[0] : cita.fecha,
  hora: cita.hora,
  estado: cita.estado,
  sintomas: cita.sintomas,
  tieneExamenes: cita.tieneExamenes,
  examenes: cita.examenes,
  motivoCancelacion: cita.motivoCancelacion,
  notasMedico: cita.notasMedico,
  createdAt: cita.createdAt,
  updatedAt: cita.updatedAt,
  ...(cita.paciente
    ? {
        paciente: {
          id: cita.paciente.id,
          nombreCompleto: cita.paciente.nombreCompleto,
          cedula: cita.paciente.cedula,
          email: cita.paciente.email,
          telefono: cita.paciente.telefono,
          tipoSeguro: cita.paciente.tipoSeguro,
        },
      }
    : {}),
  ...(cita.medico
    ? {
        medico: {
          id: cita.medico.id,
          nombreCompleto: cita.medico.usuario?.nombreCompleto || '',
          especialidad: cita.medico.especialidad,
          numeroLicencia: cita.medico.numeroLicencia,
          calificacion: Number(cita.medico.calificacion),
        },
      }
    : {}),
  ...(cita.terapia
    ? {
        terapia: {
          id: cita.terapia.id,
          nombre: cita.terapia.nombre,
          descripcion: cita.terapia.descripcion,
          especialidad: cita.terapia.especialidad,
          duracion: cita.terapia.duracion,
          precio: Number(cita.terapia.precio),
        },
      }
    : {}),
});

export const listarCitas = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const usuario = req.usuario!;
    const estado = typeof req.query.estado === 'string' ? req.query.estado : undefined;
    const fecha = typeof req.query.fecha === 'string' ? req.query.fecha : undefined;

    const where: any = {};

    if (usuario.rol === 'paciente') {
      where.pacienteId = usuario.usuarioId;
    } else if (usuario.rol === 'medico') {
      const medico = await MedicoModel.buscarPorUsuarioId(usuario.usuarioId);
      if (medico) where.medicoId = medico.id;
    }

    if (estado) {
      const estados = estado.split(',').map((e) => e.trim());
      where.estado = estados.length > 1 ? { in: estados } : estados[0];
    }

    if (fecha) {
      where.fecha = new Date(fecha);
    }

    const citas = await CitaModel.listar(where);
    res.json(citas.map(formatearCita));
  } catch (error: any) {
    console.error('Error en listarCitas:', error);
    res.status(500).json({ error: error.message || 'Error al obtener citas' });
  }
};

export const obtenerCitaPorId = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const usuario = req.usuario!;

    const cita = await CitaModel.buscarPorId(id);
    if (!cita) {
      res.status(404).json({ error: 'Cita no encontrada' });
      return;
    }

    if (usuario.rol === 'paciente' && cita.pacienteId !== usuario.usuarioId) {
      res.status(403).json({ error: 'No tienes permiso para ver esta cita' });
      return;
    }

    if (usuario.rol === 'medico') {
      const medico = await MedicoModel.buscarPorUsuarioId(usuario.usuarioId);
      if (medico && cita.medicoId !== medico.id) {
        res.status(403).json({ error: 'No tienes permiso para ver esta cita' });
        return;
      }
    }

    res.json(formatearCita(cita));
  } catch (error: any) {
    console.error('Error en obtenerCitaPorId:', error);
    res.status(500).json({ error: error.message || 'Error al obtener cita' });
  }
};

export const crearCita = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const usuario = req.usuario!;
    const { medicoId, terapiaId, fecha, hora, sintomas, tieneExamenes, examenes } = req.body;

    if (!medicoId || !terapiaId || !fecha || !hora || !sintomas) {
      res.status(400).json({ error: 'Faltan campos obligatorios' });
      return;
    }

    if (!validarFormatoFecha(fecha)) {
      res.status(400).json({ error: 'Formato de fecha inválido (debe ser YYYY-MM-DD)' });
      return;
    }

    if (!validarFormatoHora(hora)) {
      res.status(400).json({ error: 'Formato de hora inválido (debe ser HH:mm)' });
      return;
    }

    if (sintomas.length < 10) {
      res.status(400).json({ error: 'Los síntomas deben tener al menos 10 caracteres' });
      return;
    }

    try {
      validarAnticipacionMinima(fecha, hora);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
      return;
    }

    const fechaDate = new Date(fecha);
    const medicoIdNum = parseInt(medicoId, 10);

    const conflictoPaciente = await CitaModel.buscarConflictoPaciente(usuario.usuarioId, fechaDate, hora);
    if (conflictoPaciente) {
      res.status(409).json({ error: 'Ya tienes una cita agendada en esta fecha y hora' });
      return;
    }

    const conflictoMedico = await CitaModel.buscarConflictoMedico(medicoIdNum, fechaDate, hora);
    if (conflictoMedico) {
      res.status(409).json({ error: 'Este horario ya se encuentra ocupado' });
      return;
    }

    const cita = await CitaModel.crear({
      pacienteId: usuario.usuarioId,
      medicoId: medicoIdNum,
      terapiaId: parseInt(terapiaId, 10),
      fecha: fechaDate,
      hora,
      sintomas,
      tieneExamenes: Boolean(tieneExamenes),
      examenes: Array.isArray(examenes) ? examenes : [],
      estado: 'pendiente',
    });

    res.status(201).json({
      message: 'Cita creada exitosamente',
      cita: formatearCita(cita),
    });
  } catch (error: any) {
    console.error('Error en crearCita:', error);
    res.status(500).json({ error: error.message || 'Error al crear cita' });
  }
};

export const actualizarCita = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const usuario = req.usuario!;
    const { estado, notasMedico } = req.body;

    const cita = await CitaModel.buscarPorId(id);
    if (!cita) {
      res.status(404).json({ error: 'Cita no encontrada' });
      return;
    }

    if (usuario.rol === 'medico') {
      const medico = await MedicoModel.buscarPorUsuarioId(usuario.usuarioId);
      if (medico && cita.medicoId !== medico.id) {
        res.status(403).json({ error: 'No tienes permiso para modificar esta cita' });
        return;
      }
    }

    const citaActualizada = await CitaModel.actualizar(id, {
      ...(estado && { estado }),
      ...(notasMedico !== undefined && { notasMedico }),
    });

    res.json({
      message: 'Cita actualizada exitosamente',
      cita: formatearCita(citaActualizada),
    });
  } catch (error: any) {
    console.error('Error en actualizarCita:', error);
    res.status(500).json({ error: error.message || 'Error al actualizar cita' });
  }
};

export const cancelarCita = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const usuario = req.usuario!;
    const { motivo } = req.body;

    if (!motivo) {
      res.status(400).json({ error: 'Debes proporcionar un motivo de cancelación' });
      return;
    }

    const cita = await CitaModel.buscarPorId(id);
    if (!cita) {
      res.status(404).json({ error: 'Cita no encontrada' });
      return;
    }

    if (usuario.rol === 'paciente' && cita.pacienteId !== usuario.usuarioId) {
      res.status(403).json({ error: 'No tienes permiso para cancelar esta cita' });
      return;
    }

    if (!['pendiente', 'confirmada'].includes(cita.estado)) {
      res.status(400).json({ error: 'Esta cita no puede ser cancelada' });
      return;
    }

    try {
      validarTiempoCancelacion(cita.fecha.toISOString().split('T')[0], cita.hora);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
      return;
    }

    const citaCancelada = await CitaModel.actualizar(id, {
      estado: 'cancelada',
      motivoCancelacion: motivo,
    });

    res.json({
      message: 'Cita cancelada exitosamente',
      cita: formatearCita(citaCancelada),
    });
  } catch (error: any) {
    console.error('Error en cancelarCita:', error);
    res.status(500).json({ error: error.message || 'Error al cancelar cita' });
  }
};

export const obtenerHorariosDisponibles = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const medicoId = req.query.medicoId as string | undefined;
    const fecha = req.query.fecha as string | undefined;

    if (!medicoId || !fecha) {
      res.status(400).json({ error: 'medicoId y fecha son requeridos' });
      return;
    }

    if (!validarFormatoFecha(fecha)) {
      res.status(400).json({ error: 'Formato de fecha inválido (debe ser YYYY-MM-DD)' });
      return;
    }

    const medicoIdNum = parseInt(medicoId, 10);
    if (isNaN(medicoIdNum)) {
      res.status(400).json({ error: 'medicoId debe ser un número válido' });
      return;
    }

    const fechaDate = new Date(fecha);
    const diaSemana = fechaDate.getUTCDay();

    const horarios = await MedicoModel.obtenerHorariosPorDia(medicoIdNum, diaSemana);
    if (horarios.length === 0) {
      res.json([]);
      return;
    }

    const citasOcupadas = await CitaModel.obtenerHorasOcupadas(medicoIdNum, fechaDate);
    const horasOcupadas = citasOcupadas.map((c) => c.hora);
    const horariosDisponibles: any[] = [];

    for (const horario of horarios) {
      const [horaInicio, minInicio] = horario.horaInicio.split(':').map(Number);
      const [horaFin, minFin] = horario.horaFin.split(':').map(Number);

      let horaActual = horaInicio;
      let minActual = minInicio;

      while (horaActual < horaFin || (horaActual === horaFin && minActual < minFin)) {
        const horaStr = `${horaActual.toString().padStart(2, '0')}:${minActual.toString().padStart(2, '0')}`;
        let disponible = !horasOcupadas.includes(horaStr);

        if (disponible) {
          try {
            validarAnticipacionMinima(fecha, horaStr);
          } catch {
            disponible = false;
          }
        }

        horariosDisponibles.push({
          fecha,
          hora: horaStr,
          disponible,
          medicoId: medicoIdNum,
        });

        minActual += 30;
        if (minActual >= 60) {
          horaActual += 1;
          minActual = 0;
        }
      }
    }

    res.json(horariosDisponibles);
  } catch (error: any) {
    console.error('Error en obtenerHorariosDisponibles:', error);
    res.status(500).json({ error: error.message || 'Error al obtener horarios disponibles' });
  }
};
