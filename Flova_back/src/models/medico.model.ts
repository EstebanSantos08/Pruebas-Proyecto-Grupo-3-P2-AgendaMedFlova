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

  obtenerHorariosPorDia(medicoId: number, diaSemana: number) {
    return prisma.horarioAtencion.findMany({
      where: {
        medicoId,
        diaSemana,
        activo: true,
      },
    });
  },
};
