import { describe, it, expect, vi, beforeEach } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  usuario: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  medico: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  horarioAtencion: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
    createMany: vi.fn(),
  },
  terapia: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  cita: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    count: vi.fn(),
  },
  tokenRevocado: {
    upsert: vi.fn(),
    findUnique: vi.fn(),
  },
  $transaction: vi.fn((arg: any) => (Array.isArray(arg) ? Promise.all(arg) : arg(prismaMock))),
}));

vi.mock('../src/prisma', () => ({ default: prismaMock }));

import { UsuarioModel } from '../src/models/usuario.model';
import { MedicoModel } from '../src/models/medico.model';
import { TerapiaModel } from '../src/models/terapia.model';
import { CitaModel } from '../src/models/cita.model';
import { EstadisticasModel } from '../src/models/estadisticas.model';

describe('Modelos Prisma', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('UsuarioModel ejecuta todas sus consultas', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.usuario.findMany.mockResolvedValue([]);
    prismaMock.usuario.create.mockResolvedValue({ id: 2 });
    prismaMock.usuario.update.mockResolvedValue({ id: 2 });
    prismaMock.usuario.delete.mockResolvedValue({ id: 2 });
    prismaMock.tokenRevocado.upsert.mockResolvedValue({ id: 1 });
    prismaMock.tokenRevocado.findUnique.mockResolvedValue(null);

    await UsuarioModel.buscarPorCedula('1234567890');
    await UsuarioModel.buscarPorCedulaConPassword('1234567890');
    await UsuarioModel.buscarPorEmail('a@a.com');
    await UsuarioModel.buscarPorId(1);
    await UsuarioModel.listar('paciente');
    await UsuarioModel.listar();
    await UsuarioModel.crear({} as any);
    await UsuarioModel.actualizar(1, {});
    await UsuarioModel.eliminar(1);
    await UsuarioModel.revocarToken('tok', new Date());
    await UsuarioModel.buscarTokenRevocado('tok');

    expect(prismaMock.usuario.findUnique).toHaveBeenCalledTimes(4);
    expect(prismaMock.usuario.findMany).toHaveBeenCalledTimes(2);
    expect(prismaMock.tokenRevocado.upsert).toHaveBeenCalledTimes(1);
  });

  it('MedicoModel ejecuta consultas de médicos y horarios', async () => {
    prismaMock.medico.findMany.mockResolvedValue([]);
    prismaMock.medico.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.medico.create.mockResolvedValue({ id: 1 });
    prismaMock.medico.update.mockResolvedValue({ id: 1 });
    prismaMock.medico.delete.mockResolvedValue({ id: 1 });
    prismaMock.horarioAtencion.findMany.mockResolvedValue([]);
    prismaMock.horarioAtencion.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.horarioAtencion.create.mockResolvedValue({ id: 1 });
    prismaMock.horarioAtencion.update.mockResolvedValue({ id: 1 });
    prismaMock.horarioAtencion.delete.mockResolvedValue({ id: 1 });
    prismaMock.horarioAtencion.deleteMany.mockResolvedValue({ count: 1 });
    prismaMock.horarioAtencion.createMany.mockResolvedValue({ count: 1 });

    await MedicoModel.listar();
    await MedicoModel.listar('Fisioterapia');
    await MedicoModel.buscarPorId(1);
    await MedicoModel.buscarPorUsuarioId(5);
    await MedicoModel.buscarPorLicencia('MED-1');
    await MedicoModel.crear({} as any);
    await MedicoModel.actualizar(1, {});
    await MedicoModel.eliminar(1);
    await MedicoModel.obtenerHorariosPorDia(1, 1);
    await MedicoModel.listarHorarios(1);
    await MedicoModel.buscarHorarioPorId(1);
    await MedicoModel.crearHorario({} as any);
    await MedicoModel.actualizarHorario(1, {});
    await MedicoModel.eliminarHorario(1);
    await MedicoModel.reemplazarHorarios(1, [{ diaSemana: 1, horaInicio: '08:00', horaFin: '12:00' }]);
    await MedicoModel.reemplazarHorarios(1, []);

    expect(prismaMock.medico.findMany).toHaveBeenCalledTimes(2);
    expect(prismaMock.$transaction).toHaveBeenCalledTimes(2);
  });

  it('TerapiaModel, CitaModel y EstadisticasModel ejecutan todas sus consultas', async () => {
    prismaMock.terapia.findMany.mockResolvedValue([]);
    prismaMock.terapia.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.terapia.create.mockResolvedValue({ id: 1 });
    prismaMock.terapia.update.mockResolvedValue({ id: 1 });
    prismaMock.terapia.delete.mockResolvedValue({ id: 1 });
    prismaMock.cita.findMany.mockResolvedValue([]);
    prismaMock.cita.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.cita.findFirst.mockResolvedValue(null);
    prismaMock.cita.create.mockResolvedValue({ id: 1 });
    prismaMock.cita.update.mockResolvedValue({ id: 1 });
    prismaMock.usuario.count.mockResolvedValue(8);
    prismaMock.cita.count.mockResolvedValue(3);
    prismaMock.terapia.count.mockResolvedValue(6);

    await TerapiaModel.listar({ especialidad: 'Fisioterapia', activa: true });
    await TerapiaModel.listar({});
    await TerapiaModel.buscarPorId(1);
    await TerapiaModel.crear({} as any);
    await TerapiaModel.actualizar(1, {});
    await TerapiaModel.eliminar(1);

    const hoy = new Date();
    await CitaModel.listar({});
    await CitaModel.buscarPorId(1);
    await CitaModel.buscarConflictoPaciente(1, hoy, '09:00');
    await CitaModel.buscarConflictoMedico(1, hoy, '09:00');
    await CitaModel.obtenerHorasOcupadas(1, hoy);
    await CitaModel.crear({} as any);
    await CitaModel.actualizar(1, {});

    const resumen = await EstadisticasModel.obtenerResumenGeneral();
    expect(resumen.totalUsuarios).toBe(8);
    await EstadisticasModel.obtenerCitasFinancieras({});
  });
});
