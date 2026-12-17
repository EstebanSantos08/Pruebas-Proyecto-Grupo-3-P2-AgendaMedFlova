import { Prisma } from '@prisma/client';
import prisma from '../prisma';

const medicoInclude = {
  usuario: {
    select: {
      id: true,
      cedula: true,
      nombreCompleto: true,
      email: true,
      telefono: true,
    },
  },
  horariosAtencion: {
    where: { activo: true },
    orderBy: { diaSemana: 'asc' as const },
  },
};

export const MedicoModel = {
  listar(especialidad?: string) {
    return prisma.medico.findMany({
      where: {
        activo: true,
        ...(especialidad ? { especialidad } : {}),
      },
      include: medicoInclude,
      orderBy: { calificacion: 'desc' },
    });
  },

  buscarPorId(id: number) {
    return prisma.medico.findUnique({
      where: { id },
      include: medicoInclude,
    });
  },

  buscarPorUsuarioId(usuarioId: number) {
    return prisma.medico.findUnique({
      where: { usuarioId },
    });
  },

  buscarPorLicencia(numeroLicencia: string) {
    return prisma.medico.findUnique({
      where: { numeroLicencia },
    });
  },

  crear(datos: Prisma.MedicoUncheckedCreateInput) {
    return prisma.medico.create({
      data: datos,
      include: medicoInclude,
    });
  },

  actualizar(id: number, datos: Prisma.MedicoUpdateInput) {
    return prisma.medico.update({
      where: { id },
      data: datos,
      include: medicoInclude,
    });
  },

  eliminar(id: number) {
    return prisma.medico.delete({
      where: { id },
    });
  },

  obtenerHorariosPorDia(medicoId: number, diaSemana: number) {
    return prisma.horarioAtencion.findMany({
      where: {
        medicoId,
        diaSemana,
        activo: true,
      },
    });
  },

  listarHorarios(medicoId: number) {
    return prisma.horarioAtencion.findMany({
      where: { medicoId },
      orderBy: [{ diaSemana: 'asc' }, { horaInicio: 'asc' }],
    });
  },

  buscarHorarioPorId(horarioId: number) {
    return prisma.horarioAtencion.findUnique({
      where: { id: horarioId },
    });
  },

  crearHorario(datos: Prisma.HorarioAtencionUncheckedCreateInput) {
    return prisma.horarioAtencion.create({
      data: datos,
    });
  },

  actualizarHorario(horarioId: number, datos: Prisma.HorarioAtencionUpdateInput) {
    return prisma.horarioAtencion.update({
      where: { id: horarioId },
      data: datos,
    });
  },

  eliminarHorario(horarioId: number) {
    return prisma.horarioAtencion.delete({
      where: { id: horarioId },
    });
  },

  reemplazarHorarios(
    medicoId: number,
    horarios: Array<{ diaSemana: number; horaInicio: string; horaFin: string }>
  ) {
    return prisma.$transaction([
      prisma.horarioAtencion.deleteMany({ where: { medicoId } }),
      ...(horarios.length > 0
        ? [
            prisma.horarioAtencion.createMany({
              data: horarios.map((h) => ({
                medicoId,
                diaSemana: h.diaSemana,
                horaInicio: h.horaInicio,
                horaFin: h.horaFin,
                activo: true,
              })),
            }),
          ]
        : []),
    ]);
  },
};
