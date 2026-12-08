import { Prisma } from '@prisma/client';
import prisma from '../prisma';

export const EstadisticasModel = {
  async obtenerResumenGeneral() {
    const hace7Dias = new Date();
    hace7Dias.setDate(hace7Dias.getDate() - 7);

    const [
      totalUsuarios,
      totalPacientes,
      totalMedicos,
      totalAdmins,
      nuevosUltimos7Dias,
      totalCitas,
      citasPendientes,
      citasConfirmadas,
      citasCompletadas,
      citasCanceladas,
      totalTerapias,
      terapiasActivas,
      citasPendientesOConfirmadas,
      citasCompletadasDetalle,
      citasRecientes,
    ] = await Promise.all([
      prisma.usuario.count(),
      prisma.usuario.count({ where: { rol: 'paciente' } }),
      prisma.usuario.count({ where: { rol: 'medico' } }),
      prisma.usuario.count({ where: { rol: 'admin' } }),
      prisma.usuario.count({ where: { createdAt: { gte: hace7Dias } } }),
      prisma.cita.count(),
      prisma.cita.count({ where: { estado: 'pendiente' } }),
      prisma.cita.count({ where: { estado: 'confirmada' } }),
      prisma.cita.count({ where: { estado: 'completada' } }),
      prisma.cita.count({ where: { estado: 'cancelada' } }),
      prisma.terapia.count(),
      prisma.terapia.count({ where: { activa: true } }),
      prisma.cita.findMany({
        where: { estado: { in: ['pendiente', 'confirmada'] } },
        include: { terapia: { select: { precio: true } } },
      }),
      prisma.cita.findMany({
        where: { estado: 'completada' },
        include: { terapia: { select: { precio: true } } },
      }),
      prisma.cita.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          paciente: { select: { nombreCompleto: true, cedula: true } },
          medico: { include: { usuario: { select: { nombreCompleto: true } } } },
          terapia: { select: { nombre: true, precio: true } },
        },
      }),
    ]);

    return {
      totalUsuarios,
      totalPacientes,
      totalMedicos,
      totalAdmins,
      nuevosUltimos7Dias,
      totalCitas,
      citasPendientes,
      citasConfirmadas,
      citasCompletadas,
      citasCanceladas,
      totalTerapias,
      terapiasActivas,
      citasPendientesOConfirmadas,
      citasCompletadasDetalle,
      citasRecientes,
    };
  },

  obtenerCitasFinancieras(where: Prisma.CitaWhereInput) {
    return prisma.cita.findMany({
      where,
      include: {
        terapia: {
          select: {
            id: true,
            nombre: true,
            precio: true,
            especialidad: true,
          },
        },
        medico: {
          include: {
            usuario: { select: { nombreCompleto: true } },
          },
        },
      },
    });
  },
};
