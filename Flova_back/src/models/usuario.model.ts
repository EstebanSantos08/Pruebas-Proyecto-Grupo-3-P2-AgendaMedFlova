import { Prisma } from '@prisma/client';
import prisma from '../prisma';

const usuarioPublicoSelect = {
  id: true,
  cedula: true,
  username: true,
  nombreCompleto: true,
  email: true,
  telefono: true,
  tipoSeguro: true,
  rol: true,
  activo: true,
  createdAt: true,
  updatedAt: true,
  medico: {
    select: {
      id: true,
      especialidad: true,
      numeroLicencia: true,
      calificacion: true,
      pacientesAtendidos: true,
    },
  },
} satisfies Prisma.UsuarioSelect;

export const UsuarioModel = {
  buscarPorCedula(cedula: string) {
    return prisma.usuario.findUnique({
      where: { cedula },
      select: usuarioPublicoSelect,
    });
  },

  buscarPorCedulaConPassword(cedula: string) {
    return prisma.usuario.findUnique({
      where: { cedula },
      include: { medico: true },
    });
  },

  buscarPorEmail(email: string) {
    return prisma.usuario.findUnique({
      where: { email },
      select: usuarioPublicoSelect,
    });
  },

  buscarPorId(id: number) {
    return prisma.usuario.findUnique({
      where: { id },
      select: usuarioPublicoSelect,
    });
  },

  listar(rol?: string) {
    return prisma.usuario.findMany({
      where: rol ? { rol } : undefined,
      select: usuarioPublicoSelect,
      orderBy: { createdAt: 'desc' },
    });
  },

  crear(datos: Prisma.UsuarioCreateInput) {
    return prisma.usuario.create({
      data: datos,
      select: usuarioPublicoSelect,
    });
  },

  actualizar(id: number, datos: Prisma.UsuarioUpdateInput) {
    return prisma.usuario.update({
      where: { id },
      data: datos,
      select: usuarioPublicoSelect,
    });
  },

  eliminar(id: number) {
    return prisma.usuario.delete({
      where: { id },
    });
  },

  revocarToken(token: string, expiraEn: Date) {
    return prisma.tokenRevocado.upsert({
      where: { token },
      update: { expiraEn },
      create: { token, expiraEn },
    });
  },

  buscarTokenRevocado(token: string) {
    return prisma.tokenRevocado.findUnique({
      where: { token },
    });
  },
};
