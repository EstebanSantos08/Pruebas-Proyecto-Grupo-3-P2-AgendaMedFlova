import { Prisma } from '@prisma/client';
import prisma from '../prisma';

const citaInclude = {
  paciente: {
    select: {
      id: true,
      nombreCompleto: true,
      cedula: true,
      email: true,
      telefono: true,
      tipoSeguro: true,
    },
  },
  medico: {
    include: {
      usuario: {
        select: {
          nombreCompleto: true,
          email: true,
          telefono: true,
        },
      },
    },
  },
  terapia: true,
};

export const CitaModel = {
  listar(where: Prisma.CitaWhereInput) {
    return prisma.cita.findMany({
      where,
      include: citaInclude,
      orderBy: [{ fecha: 'desc' }, { hora: 'desc' }],
    });
  },

  buscarPorId(id: number) {
    return prisma.cita.findUnique({
      where: { id },
      include: citaInclude,
    });
  },

  buscarConflictoPaciente(pacienteId: number, fecha: Date, hora: string) {
    return prisma.cita.findFirst({
      where: {
        pacienteId,
        fecha,
        hora,
        estado: { in: ['pendiente', 'confirmada'] },
      },
    });
  },

  buscarConflictoMedico(medicoId: number, fecha: Date, hora: string) {
    return prisma.cita.findFirst({
      where: {
        medicoId,
        fecha,
        hora,
        estado: { in: ['pendiente', 'confirmada'] },
      },
    });
  },

  obtenerHorasOcupadas(medicoId: number, fecha: Date) {
    return prisma.cita.findMany({
      where: {
        medicoId,
        fecha,
        estado: { in: ['pendiente', 'confirmada'] },
      },
      select: { hora: true },
    });
  },

  crear(datos: Prisma.CitaUncheckedCreateInput) {
    return prisma.cita.create({
      data: datos,
      include: citaInclude,
    });
  },

  actualizar(id: number, datos: Prisma.CitaUpdateInput) {
    return prisma.cita.update({
      where: { id },
      data: datos,
      include: citaInclude,
    });
  },
};
