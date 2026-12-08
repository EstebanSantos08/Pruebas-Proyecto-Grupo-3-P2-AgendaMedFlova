import { Prisma } from '@prisma/client';
import prisma from '../prisma';

export const TerapiaModel = {
  listar(filtros: { especialidad?: string; activa?: boolean }) {
    return prisma.terapia.findMany({
      where: {
        ...(filtros.especialidad ? { especialidad: filtros.especialidad } : {}),
        activa: filtros.activa ?? true,
      },
      orderBy: { nombre: 'asc' },
    });
  },

  buscarPorId(id: number) {
    return prisma.terapia.findUnique({
      where: { id },
    });
  },

  crear(datos: Prisma.TerapiaCreateInput) {
    return prisma.terapia.create({ data: datos });
  },

  actualizar(id: number, datos: Prisma.TerapiaUpdateInput) {
    return prisma.terapia.update({
      where: { id },
      data: datos,
    });
  },

  eliminar(id: number) {
    return prisma.terapia.delete({
      where: { id },
    });
  },
};
