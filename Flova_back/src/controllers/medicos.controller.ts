import { Request, Response } from 'express';
import prisma from '../prisma';
import { MedicoModel } from '../models/medico.model';
import { UsuarioModel } from '../models/usuario.model';
import { encriptarPassword } from '../utils/password';
import { validarCedulaEcuatoriana, validarFormatoHora } from '../utils/validadores';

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
    id: h.id,
    diaSemana: h.diaSemana,
    horaInicio: h.horaInicio,
    horaFin: h.horaFin,
    activo: h.activo,
  })),
});

interface HorarioEntrada {
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
}

const validarListaHorarios = (horarios: unknown): HorarioEntrada[] => {
  if (!Array.isArray(horarios)) {
    throw new Error('horariosAtencion debe ser un arreglo');
  }

  return horarios.map((item: any) => {
    const diaSemana = Number(item?.diaSemana);
    const horaInicio = String(item?.horaInicio ?? '');
    const horaFin = String(item?.horaFin ?? '');

    if (!Number.isInteger(diaSemana) || diaSemana < 0 || diaSemana > 6) {
      throw new Error('diaSemana debe ser un entero entre 0 (Domingo) y 6 (Sábado)');
    }
    if (!validarFormatoHora(horaInicio) || !validarFormatoHora(horaFin)) {
      throw new Error('horaInicio y horaFin deben tener formato HH:mm');
    }
    if (horaInicio >= horaFin) {
      throw new Error('horaInicio debe ser menor a horaFin');
    }

    return { diaSemana, horaInicio, horaFin };
  });
};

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

export const crearMedico = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      usuarioId,
      cedula,
      nombreCompleto,
      email,
      telefono,
      tipoSeguro,
      password,
      especialidad,
      numeroLicencia,
      calificacion,
      pacientesAtendidos,
      horariosAtencion,
    } = req.body;

    if (!especialidad || !numeroLicencia) {
      res.status(400).json({ error: 'especialidad y numeroLicencia son obligatorios' });
      return;
    }

    let horariosValidados: HorarioEntrada[] = [];
    if (horariosAtencion !== undefined) {
      try {
        horariosValidados = validarListaHorarios(horariosAtencion);
      } catch (err: any) {
        res.status(400).json({ error: err.message });
        return;
      }
    }

    const licenciaExistente = await MedicoModel.buscarPorLicencia(String(numeroLicencia).trim());
    if (licenciaExistente) {
      res.status(409).json({ error: 'Ya existe un médico con ese número de licencia' });
      return;
    }

    if (usuarioId !== undefined) {
      const uid = parseInt(String(usuarioId), 10);
      if (isNaN(uid)) {
        res.status(400).json({ error: 'usuarioId debe ser un número válido' });
        return;
      }

      const usuario = await UsuarioModel.buscarPorId(uid);
      if (!usuario) {
        res.status(404).json({ error: 'Usuario no encontrado' });
        return;
      }

      const medicoExistente = await MedicoModel.buscarPorUsuarioId(uid);
      if (medicoExistente) {
        res.status(409).json({ error: 'Este usuario ya tiene un perfil de médico' });
        return;
      }

      const medicoCreado = await prisma.$transaction(async (tx) => {
        if (usuario.rol !== 'medico') {
          await tx.usuario.update({
            where: { id: uid },
            data: { rol: 'medico' },
          });
        }

        return tx.medico.create({
          data: {
            usuarioId: uid,
            especialidad: String(especialidad).trim(),
            numeroLicencia: String(numeroLicencia).trim(),
            ...(calificacion !== undefined ? { calificacion: Number(calificacion) } : {}),
            ...(pacientesAtendidos !== undefined ? { pacientesAtendidos: parseInt(String(pacientesAtendidos), 10) } : {}),
            ...(horariosValidados.length > 0
              ? {
                  horariosAtencion: {
                    create: horariosValidados.map((h) => ({ ...h, activo: true })),
                  },
                }
              : {}),
          },
          include: {
            usuario: {
              select: { id: true, cedula: true, nombreCompleto: true, email: true, telefono: true },
            },
            horariosAtencion: {
              where: { activo: true },
              orderBy: { diaSemana: 'asc' },
            },
          },
        });
      });

      res.status(201).json({
        message: 'Médico creado exitosamente',
        medico: formatearMedico(medicoCreado),
      });
      return;
    }

    if (!cedula || !nombreCompleto || !password) {
      res.status(400).json({
        error: 'Debes proporcionar usuarioId o los datos del usuario (cedula, nombreCompleto, password)',
      });
      return;
    }

    const cedulaStr = String(cedula).trim();
    if (!validarCedulaEcuatoriana(cedulaStr)) {
      res.status(400).json({ error: 'Cédula ecuatoriana inválida' });
      return;
    }

    if (String(password).length < 6) {
      res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
      return;
    }

    const usuarioExistente = await UsuarioModel.buscarPorCedula(cedulaStr);
    if (usuarioExistente) {
      res.status(409).json({ error: 'Ya existe un usuario registrado con esta cédula' });
      return;
    }

    if (email) {
      const emailExistente = await UsuarioModel.buscarPorEmail(String(email).trim());
      if (emailExistente) {
        res.status(409).json({ error: 'Ya existe un usuario registrado con este correo' });
        return;
      }
    }

    const passwordHash = await encriptarPassword(String(password));

    const medicoCreado = await prisma.$transaction(async (tx) => {
      const nuevoUsuario = await tx.usuario.create({
        data: {
          cedula: cedulaStr,
          username: cedulaStr,
          nombreCompleto: String(nombreCompleto).trim(),
          email: email ? String(email).trim() : null,
          telefono: telefono ? String(telefono).trim() : null,
          tipoSeguro: tipoSeguro ? String(tipoSeguro) : 'privado',
          password: passwordHash,
          rol: 'medico',
        },
      });

      return tx.medico.create({
        data: {
          usuarioId: nuevoUsuario.id,
          especialidad: String(especialidad).trim(),
          numeroLicencia: String(numeroLicencia).trim(),
          ...(calificacion !== undefined ? { calificacion: Number(calificacion) } : {}),
          ...(pacientesAtendidos !== undefined ? { pacientesAtendidos: parseInt(String(pacientesAtendidos), 10) } : {}),
          ...(horariosValidados.length > 0
            ? {
                horariosAtencion: {
                  create: horariosValidados.map((h) => ({ ...h, activo: true })),
                },
              }
            : {}),
        },
        include: {
          usuario: {
            select: { id: true, cedula: true, nombreCompleto: true, email: true, telefono: true },
          },
          horariosAtencion: {
            where: { activo: true },
            orderBy: { diaSemana: 'asc' },
          },
        },
      });
    });

    res.status(201).json({
      message: 'Médico creado exitosamente',
      medico: formatearMedico(medicoCreado),
    });
  } catch (error: any) {
    console.error('Error en crearMedico:', error);
    res.status(500).json({ error: error.message || 'Error al crear médico' });
  }
};

export const actualizarMedico = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const medicoActual = await MedicoModel.buscarPorId(id);

    if (!medicoActual) {
      res.status(404).json({ error: 'Médico no encontrado' });
      return;
    }

    const {
      nombreCompleto,
      email,
      telefono,
      especialidad,
      numeroLicencia,
      calificacion,
      pacientesAtendidos,
      activo,
      horariosAtencion,
    } = req.body;

    if (numeroLicencia && String(numeroLicencia).trim() !== medicoActual.numeroLicencia) {
      const licenciaExistente = await MedicoModel.buscarPorLicencia(String(numeroLicencia).trim());
      if (licenciaExistente && licenciaExistente.id !== id) {
        res.status(409).json({ error: 'Ya existe un médico con ese número de licencia' });
        return;
      }
    }

    if (email !== undefined && email !== null && String(email).trim() !== medicoActual.usuario.email) {
      const emailStr = String(email).trim();
      if (emailStr) {
        const emailExistente = await UsuarioModel.buscarPorEmail(emailStr);
        if (emailExistente && emailExistente.id !== medicoActual.usuarioId) {
          res.status(409).json({ error: 'Ya existe un usuario registrado con este correo' });
          return;
        }
      }
    }

    let horariosValidados: HorarioEntrada[] | undefined;
    if (horariosAtencion !== undefined) {
      try {
        horariosValidados = validarListaHorarios(horariosAtencion);
      } catch (err: any) {
        res.status(400).json({ error: err.message });
        return;
      }
    }

    if (nombreCompleto !== undefined || email !== undefined || telefono !== undefined) {
      await UsuarioModel.actualizar(medicoActual.usuarioId, {
        ...(nombreCompleto !== undefined ? { nombreCompleto: String(nombreCompleto).trim() } : {}),
        ...(email !== undefined ? { email: email ? String(email).trim() : null } : {}),
        ...(telefono !== undefined ? { telefono: telefono ? String(telefono).trim() : null } : {}),
      });
    }

    await MedicoModel.actualizar(id, {
      ...(especialidad !== undefined ? { especialidad: String(especialidad).trim() } : {}),
      ...(numeroLicencia !== undefined ? { numeroLicencia: String(numeroLicencia).trim() } : {}),
      ...(calificacion !== undefined ? { calificacion: Number(calificacion) } : {}),
      ...(pacientesAtendidos !== undefined ? { pacientesAtendidos: parseInt(String(pacientesAtendidos), 10) } : {}),
      ...(activo !== undefined ? { activo: Boolean(activo) } : {}),
    });

    if (horariosValidados !== undefined) {
      await MedicoModel.reemplazarHorarios(id, horariosValidados);
    }

    const medicoActualizado = await MedicoModel.buscarPorId(id);
    res.json({
      message: 'Médico actualizado exitosamente',
      medico: formatearMedico(medicoActualizado),
    });
  } catch (error: any) {
    console.error('Error en actualizarMedico:', error);
    res.status(500).json({ error: error.message || 'Error al actualizar médico' });
  }
};

export const eliminarMedico = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const medico = await MedicoModel.buscarPorId(id);

    if (!medico) {
      res.status(404).json({ error: 'Médico no encontrado' });
      return;
    }

    await MedicoModel.eliminar(id);
    res.json({ message: 'Médico eliminado exitosamente' });
  } catch (error: any) {
    console.error('Error en eliminarMedico:', error);
    res.status(500).json({ error: error.message || 'Error al eliminar médico' });
  }
};

export const listarHorariosMedico = async (req: Request, res: Response): Promise<void> => {
  try {
    const medicoId = parseInt(req.params.id, 10);
    const medico = await MedicoModel.buscarPorId(medicoId);

    if (!medico) {
      res.status(404).json({ error: 'Médico no encontrado' });
      return;
    }

    const horarios = await MedicoModel.listarHorarios(medicoId);
    res.json(horarios);
  } catch (error: any) {
    console.error('Error en listarHorariosMedico:', error);
    res.status(500).json({ error: error.message || 'Error al obtener horarios del médico' });
  }
};

export const crearHorarioMedico = async (req: Request, res: Response): Promise<void> => {
  try {
    const medicoId = parseInt(req.params.id, 10);
    const medico = await MedicoModel.buscarPorId(medicoId);

    if (!medico) {
      res.status(404).json({ error: 'Médico no encontrado' });
      return;
    }

    const { diaSemana, horaInicio, horaFin, activo } = req.body;
    const diaNum = Number(diaSemana);
    const inicioStr = String(horaInicio ?? '');
    const finStr = String(horaFin ?? '');

    if (!Number.isInteger(diaNum) || diaNum < 0 || diaNum > 6) {
      res.status(400).json({ error: 'diaSemana debe ser un entero entre 0 (Domingo) y 6 (Sábado)' });
      return;
    }
    if (!validarFormatoHora(inicioStr) || !validarFormatoHora(finStr)) {
      res.status(400).json({ error: 'horaInicio y horaFin deben tener formato HH:mm' });
      return;
    }
    if (inicioStr >= finStr) {
      res.status(400).json({ error: 'horaInicio debe ser menor a horaFin' });
      return;
    }

    const horario = await MedicoModel.crearHorario({
      medicoId,
      diaSemana: diaNum,
      horaInicio: inicioStr,
      horaFin: finStr,
      activo: activo !== undefined ? Boolean(activo) : true,
    });

    res.status(201).json({
      message: 'Horario creado exitosamente',
      horario,
    });
  } catch (error: any) {
    console.error('Error en crearHorarioMedico:', error);
    res.status(500).json({ error: error.message || 'Error al crear horario' });
  }
};

export const actualizarHorarioMedico = async (req: Request, res: Response): Promise<void> => {
  try {
    const medicoId = parseInt(req.params.id, 10);
    const horarioId = parseInt(req.params.horarioId, 10);

    const actual = await MedicoModel.buscarHorarioPorId(horarioId);
    if (!actual || actual.medicoId !== medicoId) {
      res.status(404).json({ error: 'Horario no encontrado' });
      return;
    }

    const diaSemana = req.body.diaSemana !== undefined ? Number(req.body.diaSemana) : actual.diaSemana;
    const horaInicio = req.body.horaInicio !== undefined ? String(req.body.horaInicio) : actual.horaInicio;
    const horaFin = req.body.horaFin !== undefined ? String(req.body.horaFin) : actual.horaFin;

    if (!Number.isInteger(diaSemana) || diaSemana < 0 || diaSemana > 6) {
      res.status(400).json({ error: 'diaSemana debe ser un entero entre 0 (Domingo) y 6 (Sábado)' });
      return;
    }
    if (!validarFormatoHora(horaInicio) || !validarFormatoHora(horaFin)) {
      res.status(400).json({ error: 'horaInicio y horaFin deben tener formato HH:mm' });
      return;
    }
    if (horaInicio >= horaFin) {
      res.status(400).json({ error: 'horaInicio debe ser menor a horaFin' });
      return;
    }

    const horario = await MedicoModel.actualizarHorario(horarioId, {
      diaSemana,
      horaInicio,
      horaFin,
      ...(req.body.activo !== undefined ? { activo: Boolean(req.body.activo) } : {}),
    });

    res.json({
      message: 'Horario actualizado exitosamente',
      horario,
    });
  } catch (error: any) {
    console.error('Error en actualizarHorarioMedico:', error);
    res.status(500).json({ error: error.message || 'Error al actualizar horario' });
  }
};

export const eliminarHorarioMedico = async (req: Request, res: Response): Promise<void> => {
  try {
    const medicoId = parseInt(req.params.id, 10);
    const horarioId = parseInt(req.params.horarioId, 10);

    const actual = await MedicoModel.buscarHorarioPorId(horarioId);
    if (!actual || actual.medicoId !== medicoId) {
      res.status(404).json({ error: 'Horario no encontrado' });
      return;
    }

    await MedicoModel.eliminarHorario(horarioId);
    res.json({ message: 'Horario eliminado exitosamente' });
  } catch (error: any) {
    console.error('Error en eliminarHorarioMedico:', error);
    res.status(500).json({ error: error.message || 'Error al eliminar horario' });
  }
};
