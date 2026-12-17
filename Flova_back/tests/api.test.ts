import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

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
    findUnique: vi.fn().mockResolvedValue(null),
  },
  $transaction: vi.fn((arg: any) => (Array.isArray(arg) ? Promise.all(arg) : arg(prismaMock))),
}));

vi.mock('../src/prisma', () => ({ default: prismaMock }));

import app from '../src/index';
import { generarToken } from '../src/utils/jwt';
import { encriptarPassword } from '../src/utils/password';

const adminToken = generarToken({ usuarioId: 1, cedula: 'admin', rol: 'admin', nombreCompleto: 'Admin' });
const pacienteToken = generarToken({ usuarioId: 2, cedula: '1234567890', rol: 'paciente', nombreCompleto: 'Juan' });
const medicoToken = generarToken({ usuarioId: 5, cedula: '1111111111', rol: 'medico', nombreCompleto: 'Dr. Carlos' });

function fechaFuturaDias(dias: number): string {
  const d = new Date(Date.now() + dias * 24 * 3600 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const sampleMedico = {
  id: 1,
  usuarioId: 5,
  especialidad: 'Fisioterapia',
  numeroLicencia: 'MED-FIS-001',
  calificacion: 4.8,
  pacientesAtendidos: 245,
  activo: true,
  usuario: {
    id: 5,
    cedula: '1111111111',
    nombreCompleto: 'Dr. Carlos Mendoza',
    email: 'carlos@flova.com',
    telefono: '0991111111',
  },
  horariosAtencion: [{ id: 1, diaSemana: 1, horaInicio: '08:00', horaFin: '12:00', activo: true }],
};

const sampleTerapia = {
  id: 1,
  nombre: 'Fisioterapia Deportiva',
  descripcion: 'Rehabilitación',
  especialidad: 'Fisioterapia',
  duracion: 60,
  precio: 45,
  imagen: null,
  activa: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('API Endpoints Flova', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    prismaMock.tokenRevocado.findUnique.mockResolvedValue(null);
  });

  it('GET /api/salud responde ok', async () => {
    const res = await request(app).get('/api/salud');
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('ok');
  });

  describe('/api/auth', () => {
    it('registra paciente y valida errores', async () => {
      let res = await request(app).post('/api/auth/registro').send({ cedula: '123' });
      expect(res.status).toBe(400);

      res = await request(app).post('/api/auth/registro').send({
        cedula: '0000000000',
        nombreCompleto: 'Test',
        tipoSeguro: 'iess',
        password: 'password123',
      });
      expect(res.status).toBe(400);

      res = await request(app).post('/api/auth/registro').send({
        cedula: '1710034065',
        nombreCompleto: 'Test',
        tipoSeguro: 'iess',
        password: '123',
      });
      expect(res.status).toBe(400);

      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 9 });
      res = await request(app).post('/api/auth/registro').send({
        cedula: '1710034065',
        nombreCompleto: 'Test',
        tipoSeguro: 'iess',
        password: 'password123',
      });
      expect(res.status).toBe(409);

      prismaMock.usuario.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 9 });
      res = await request(app).post('/api/auth/registro').send({
        cedula: '1710034065',
        nombreCompleto: 'Test',
        email: 'dup@flova.com',
        tipoSeguro: 'iess',
        password: 'password123',
      });
      expect(res.status).toBe(409);

      prismaMock.usuario.findUnique.mockResolvedValue(null);
      prismaMock.usuario.create.mockResolvedValueOnce({
        id: 10,
        cedula: '1710034065',
        username: '1710034065',
        nombreCompleto: 'Nuevo Paciente',
        email: null,
        telefono: null,
        tipoSeguro: 'iess',
        rol: 'paciente',
        activo: true,
      });
      res = await request(app).post('/api/auth/registro').send({
        cedula: '1710034065',
        nombreCompleto: 'Nuevo Paciente',
        tipoSeguro: 'iess',
        password: 'password123',
      });
      expect(res.status).toBe(201);
    });

    it('inicia sesión, consulta perfil y cierra sesión', async () => {
      let res = await request(app).post('/api/auth/login').send({ cedula: 'admin' });
      expect(res.status).toBe(400);

      prismaMock.usuario.findUnique.mockResolvedValueOnce(null);
      res = await request(app).post('/api/auth/login').send({ cedula: 'noexiste', password: '123' });
      expect(res.status).toBe(404);

      const hash = await encriptarPassword('admin123');
      prismaMock.usuario.findUnique.mockResolvedValueOnce({
        id: 1,
        cedula: 'admin',
        password: hash,
        rol: 'admin',
        nombreCompleto: 'Admin',
        medico: { id: 1, especialidad: 'F', numeroLicencia: 'L', calificacion: 5, pacientesAtendidos: 1 },
      });
      res = await request(app).post('/api/auth/login').send({ cedula: 'admin', password: 'wrong' });
      expect(res.status).toBe(401);

      prismaMock.usuario.findUnique.mockResolvedValueOnce({
        id: 1,
        cedula: 'admin',
        username: 'admin',
        password: hash,
        rol: 'admin',
        nombreCompleto: 'Admin',
        email: 'admin@flova.com',
        telefono: '099',
        tipoSeguro: 'ninguno',
        activo: true,
      });
      res = await request(app).post('/api/auth/login').send({ cedula: 'admin', password: 'admin123' });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeTruthy();

      prismaMock.usuario.findUnique.mockResolvedValueOnce(null);
      res = await request(app).get('/api/auth/perfil').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);

      prismaMock.usuario.findUnique.mockResolvedValueOnce({
        id: 1,
        cedula: 'admin',
        rol: 'admin',
        nombreCompleto: 'Admin',
      });
      res = await request(app).get('/api/auth/perfil').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);

      prismaMock.tokenRevocado.upsert.mockResolvedValueOnce({});
      res = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('/api/usuarios', () => {
    it('soporta listar, obtener, crear, actualizar y eliminar', async () => {
      prismaMock.usuario.findMany.mockResolvedValueOnce([
        { id: 1, cedula: 'admin', rol: 'admin', medico: { id: 1, calificacion: 4.5 } },
      ]);
      let res = await request(app).get('/api/usuarios?rol=admin').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);

      res = await request(app).get('/api/usuarios/1').set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(403);

      prismaMock.usuario.findUnique.mockResolvedValueOnce(null);
      res = await request(app).get('/api/usuarios/99').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);

      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 2, cedula: '1234567890', rol: 'paciente' });
      res = await request(app).get('/api/usuarios/2').set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(200);

      // POST /api/usuarios validations + success
      res = await request(app).post('/api/usuarios').set('Authorization', `Bearer ${adminToken}`).send({});
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cedula: 'bad', nombreCompleto: 'A', tipoSeguro: 'iess', password: 'password123' });
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cedula: '1710034065', nombreCompleto: 'A', tipoSeguro: 'iess', password: '123' });
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cedula: '1710034065', nombreCompleto: 'A', tipoSeguro: 'iess', password: 'password123', rol: 'super' });
      expect(res.status).toBe(400);

      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 3 });
      res = await request(app)
        .post('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cedula: '1710034065', nombreCompleto: 'A', tipoSeguro: 'iess', password: 'password123' });
      expect(res.status).toBe(409);

      prismaMock.usuario.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 3 });
      res = await request(app)
        .post('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          cedula: '1710034065',
          nombreCompleto: 'A',
          email: 'x@flova.com',
          tipoSeguro: 'iess',
          password: 'password123',
        });
      expect(res.status).toBe(409);

      prismaMock.usuario.findUnique.mockResolvedValue(null);
      prismaMock.usuario.create.mockResolvedValueOnce({ id: 15, cedula: '1710034065', rol: 'paciente' });
      res = await request(app)
        .post('/api/usuarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          cedula: '1710034065',
          nombreCompleto: 'Usuario Nuevo',
          email: 'nuevo@flova.com',
          telefono: '099',
          tipoSeguro: 'iess',
          password: 'password123',
        });
      expect(res.status).toBe(201);

      // PUT /api/usuarios/:id
      res = await request(app).put('/api/usuarios/1').set('Authorization', `Bearer ${pacienteToken}`).send({});
      expect(res.status).toBe(403);

      res = await request(app)
        .put('/api/usuarios/2')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({ rol: 'admin' });
      expect(res.status).toBe(403);

      prismaMock.usuario.findUnique.mockResolvedValueOnce(null);
      res = await request(app)
        .put('/api/usuarios/99')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombreCompleto: 'X' });
      expect(res.status).toBe(404);

      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 2 });
      prismaMock.usuario.update.mockResolvedValueOnce({ id: 2, nombreCompleto: 'Editado' });
      res = await request(app)
        .put('/api/usuarios/2')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombreCompleto: 'Editado', email: 'e@e.com', telefono: '1', tipoSeguro: 'privado', rol: 'paciente', password: 'password123' });
      expect(res.status).toBe(200);

      // DELETE /api/usuarios/:id
      prismaMock.usuario.findUnique.mockResolvedValueOnce(null);
      res = await request(app).delete('/api/usuarios/99').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);

      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 2 });
      prismaMock.usuario.delete.mockResolvedValueOnce({ id: 2 });
      res = await request(app).delete('/api/usuarios/2').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('/api/terapias', () => {
    it('ejecuta CRUD completo y validaciones', async () => {
      prismaMock.terapia.findMany.mockResolvedValueOnce([sampleTerapia]);
      let res = await request(app).get('/api/terapias?especialidad=Fisioterapia&activa=true');
      expect(res.status).toBe(200);

      prismaMock.terapia.findUnique.mockResolvedValueOnce(null);
      res = await request(app).get('/api/terapias/99');
      expect(res.status).toBe(404);

      prismaMock.terapia.findUnique.mockResolvedValueOnce(sampleTerapia);
      res = await request(app).get('/api/terapias/1');
      expect(res.status).toBe(200);

      res = await request(app).post('/api/terapias').set('Authorization', `Bearer ${adminToken}`).send({});
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/terapias')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: 'T', descripcion: 'D', especialidad: 'F', duracion: 0, precio: 10 });
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/terapias')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: 'T', descripcion: 'D', especialidad: 'F', duracion: 30, precio: -5 });
      expect(res.status).toBe(400);

      prismaMock.terapia.create.mockResolvedValueOnce(sampleTerapia);
      res = await request(app)
        .post('/api/terapias')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: 'T', descripcion: 'D', especialidad: 'F', duracion: 30, precio: 25 });
      expect(res.status).toBe(201);

      prismaMock.terapia.findUnique.mockResolvedValueOnce(null);
      res = await request(app).put('/api/terapias/99').set('Authorization', `Bearer ${adminToken}`).send({ precio: 50 });
      expect(res.status).toBe(404);

      prismaMock.terapia.findUnique.mockResolvedValueOnce(sampleTerapia);
      prismaMock.terapia.update.mockResolvedValueOnce({ ...sampleTerapia, precio: 50 });
      res = await request(app)
        .put('/api/terapias/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: 'T2', descripcion: 'D2', especialidad: 'F', duracion: 45, precio: 50, imagen: null, activa: true });
      expect(res.status).toBe(200);

      prismaMock.terapia.findUnique.mockResolvedValueOnce(null);
      res = await request(app).delete('/api/terapias/99').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);

      prismaMock.terapia.findUnique.mockResolvedValueOnce(sampleTerapia);
      prismaMock.terapia.delete.mockResolvedValueOnce(sampleTerapia);
      res = await request(app).delete('/api/terapias/1').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('/api/medicos y horarios', () => {
    it('lista, crea (ambos modos), actualiza, elimina médicos y gestiona horarios', async () => {
      prismaMock.medico.findMany.mockResolvedValueOnce([sampleMedico]);
      let res = await request(app).get('/api/medicos');
      expect(res.status).toBe(200);

      prismaMock.medico.findMany.mockResolvedValueOnce([sampleMedico]);
      res = await request(app).get('/api/medicos/especialidad/Fisioterapia');
      expect(res.status).toBe(200);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app).get('/api/medicos/99');
      expect(res.status).toBe(404);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      res = await request(app).get('/api/medicos/1');
      expect(res.status).toBe(200);

      // POST validations
      res = await request(app).post('/api/medicos').set('Authorization', `Bearer ${adminToken}`).send({});
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ especialidad: 'F', numeroLicencia: 'L1', horariosAtencion: [{ diaSemana: 9, horaInicio: '08:00', horaFin: '12:00' }] });
      expect(res.status).toBe(400);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ especialidad: 'F', numeroLicencia: 'MED-FIS-001', usuarioId: 5 });
      expect(res.status).toBe(409);

      // POST con usuarioId existente
      prismaMock.medico.findUnique.mockResolvedValueOnce(null); // licencia
      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 9, rol: 'paciente' });
      prismaMock.medico.findUnique.mockResolvedValueOnce(null); // buscarPorUsuarioId
      prismaMock.medico.create.mockResolvedValueOnce(sampleMedico);
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          usuarioId: 9,
          especialidad: 'Fisioterapia',
          numeroLicencia: 'MED-NEW-1',
          calificacion: 4.5,
          pacientesAtendidos: 10,
          horariosAtencion: [{ diaSemana: 1, horaInicio: '08:00', horaFin: '12:00' }],
        });
      expect(res.status).toBe(201);

      // POST todo en uno
      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      prismaMock.usuario.findUnique.mockResolvedValueOnce(null);
      prismaMock.usuario.create.mockResolvedValueOnce({ id: 12 });
      prismaMock.medico.create.mockResolvedValueOnce(sampleMedico);
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          cedula: '1713175071',
          nombreCompleto: 'Dra. Nueva',
          email: 'dra@flova.com',
          telefono: '099',
          password: 'password123',
          especialidad: 'Psicología',
          numeroLicencia: 'MED-NEW-2',
        });
      expect(res.status).toBe(201);

      // PUT /api/medicos/:id
      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app).put('/api/medicos/99').set('Authorization', `Bearer ${adminToken}`).send({});
      expect(res.status).toBe(404);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico).mockResolvedValueOnce(sampleMedico);
      prismaMock.medico.update.mockResolvedValueOnce(sampleMedico);
      prismaMock.usuario.update.mockResolvedValueOnce({});
      prismaMock.horarioAtencion.deleteMany.mockResolvedValueOnce({});
      prismaMock.horarioAtencion.createMany.mockResolvedValueOnce({});
      res = await request(app)
        .put('/api/medicos/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          nombreCompleto: 'Dr. Actualizado',
          especialidad: 'Psicología',
          calificacion: 4.9,
          pacientesAtendidos: 300,
          activo: true,
          horariosAtencion: [{ diaSemana: 2, horaInicio: '09:00', horaFin: '13:00' }],
        });
      expect(res.status).toBe(200);

      // Horarios sub-CRUD
      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      prismaMock.horarioAtencion.findMany.mockResolvedValueOnce(sampleMedico.horariosAtencion);
      res = await request(app).get('/api/medicos/1/horarios');
      expect(res.status).toBe(200);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      prismaMock.horarioAtencion.create.mockResolvedValueOnce({ id: 2, medicoId: 1, diaSemana: 3, horaInicio: '14:00', horaFin: '18:00', activo: true });
      res = await request(app)
        .post('/api/medicos/1/horarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ diaSemana: 3, horaInicio: '14:00', horaFin: '18:00' });
      expect(res.status).toBe(201);

      prismaMock.horarioAtencion.findUnique.mockResolvedValueOnce({ id: 2, medicoId: 1, diaSemana: 3, horaInicio: '14:00', horaFin: '18:00' });
      prismaMock.horarioAtencion.update.mockResolvedValueOnce({ id: 2, medicoId: 1, diaSemana: 3, horaInicio: '14:00', horaFin: '19:00' });
      res = await request(app)
        .put('/api/medicos/1/horarios/2')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ horaFin: '19:00', activo: true });
      expect(res.status).toBe(200);

      prismaMock.horarioAtencion.findUnique.mockResolvedValueOnce({ id: 2, medicoId: 1 });
      prismaMock.horarioAtencion.delete.mockResolvedValueOnce({ id: 2 });
      res = await request(app)
        .delete('/api/medicos/1/horarios/2')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);

      // DELETE /api/medicos/:id
      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      prismaMock.medico.delete.mockResolvedValueOnce(sampleMedico);
      res = await request(app).delete('/api/medicos/1').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('/api/citas y /api/estadisticas', () => {
    it('cubre horarios disponibles, listar, crear, actualizar y cancelar citas', async () => {
      const fechaFutura = fechaFuturaDias(5);
      const fechaDate = new Date(`${fechaFutura}T00:00:00Z`);

      const citaEjemplo = {
        id: 1,
        pacienteId: 2,
        medicoId: 1,
        terapiaId: 1,
        fecha: fechaDate,
        hora: '09:00',
        estado: 'pendiente',
        sintomas: 'Dolor lumbar persistente',
        tieneExamenes: false,
        examenes: [],
        motivoCancelacion: null,
        notasMedico: null,
        paciente: { id: 2, nombreCompleto: 'Juan', cedula: '1234567890', email: null, telefono: null, tipoSeguro: 'iess' },
        medico: sampleMedico,
        terapia: sampleTerapia,
      };

      // Horarios disponibles
      let res = await request(app).get('/api/citas/horarios-disponibles').set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(400);

      prismaMock.horarioAtencion.findMany.mockResolvedValueOnce([{ diaSemana: 1, horaInicio: '08:00', horaFin: '09:00' }]);
      prismaMock.cita.findMany.mockResolvedValueOnce([{ hora: '08:00' }]);
      res = await request(app)
        .get(`/api/citas/horarios-disponibles?medicoId=1&fecha=${fechaFutura}`)
        .set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);

      // Listar por rol
      prismaMock.cita.findMany.mockResolvedValueOnce([citaEjemplo]);
      res = await request(app).get(`/api/citas?estado=pendiente,confirmada&fecha=${fechaFutura}`).set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(200);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      prismaMock.cita.findMany.mockResolvedValueOnce([citaEjemplo]);
      res = await request(app).get('/api/citas').set('Authorization', `Bearer ${medicoToken}`);
      expect(res.status).toBe(200);

      // Obtener por ID
      prismaMock.cita.findUnique.mockResolvedValueOnce({ ...citaEjemplo, pacienteId: 99 });
      res = await request(app).get('/api/citas/1').set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(403);

      prismaMock.cita.findUnique.mockResolvedValueOnce(citaEjemplo);
      res = await request(app).get('/api/citas/1').set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(200);

      // Crear cita
      res = await request(app).post('/api/citas').set('Authorization', `Bearer ${pacienteToken}`).send({});
      expect(res.status).toBe(400);

      prismaMock.cita.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
      prismaMock.cita.create.mockResolvedValueOnce(citaEjemplo);
      res = await request(app)
        .post('/api/citas')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({
          medicoId: 1,
          terapiaId: 1,
          fecha: fechaFutura,
          hora: '09:00',
          sintomas: 'Dolor lumbar persistente desde hace días',
        });
      expect(res.status).toBe(201);

      // Actualizar cita
      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      prismaMock.cita.findUnique.mockResolvedValueOnce(citaEjemplo);
      prismaMock.cita.update.mockResolvedValueOnce({ ...citaEjemplo, estado: 'confirmada' });
      res = await request(app)
        .put('/api/citas/1')
        .set('Authorization', `Bearer ${medicoToken}`)
        .send({ estado: 'confirmada', notasMedico: 'Confirmada' });
      expect(res.status).toBe(200);

      // Cancelar cita
      res = await request(app).delete('/api/citas/1').set('Authorization', `Bearer ${pacienteToken}`).send({});
      expect(res.status).toBe(400);

      prismaMock.cita.findUnique.mockResolvedValueOnce(citaEjemplo);
      prismaMock.cita.update.mockResolvedValueOnce({ ...citaEjemplo, estado: 'cancelada' });
      res = await request(app)
        .delete('/api/citas/1')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({ motivo: 'Cambio de planes' });
      expect(res.status).toBe(200);
    });

    it('calcula estadísticas admin y financieras', async () => {
      prismaMock.usuario.count.mockResolvedValue(8);
      prismaMock.cita.count.mockResolvedValue(3);
      prismaMock.terapia.count.mockResolvedValue(6);
      prismaMock.cita.findMany
        .mockResolvedValueOnce([{ terapia: { precio: 45 } }, { terapia: { precio: 50 } }])
        .mockResolvedValueOnce([{ terapia: { precio: 55 } }])
        .mockResolvedValueOnce([
          {
            id: 1,
            fecha: new Date('2026-12-20'),
            hora: '10:00',
            estado: 'pendiente',
            paciente: { nombreCompleto: 'Juan' },
            medico: { usuario: { nombreCompleto: 'Dr. Carlos' } },
            terapia: { nombre: 'Fisio', precio: 45 },
          },
        ]);

      let res = await request(app).get('/api/estadisticas/admin').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.finanzas.ingresosEsperados).toBe(95);

      prismaMock.cita.findMany.mockResolvedValueOnce([
        { estado: 'completada', terapia: { id: 1, nombre: 'F', especialidad: 'F', precio: 50 }, medico: { id: 1, especialidad: 'F', usuario: { nombreCompleto: 'Dr' } } },
        { estado: 'confirmada', terapia: { id: 1, nombre: 'F', especialidad: 'F', precio: 50 }, medico: { id: 1, especialidad: 'F', usuario: { nombreCompleto: 'Dr' } } },
        { estado: 'pendiente', terapia: { id: 1, nombre: 'F', especialidad: 'F', precio: 50 }, medico: { id: 1, especialidad: 'F', usuario: { nombreCompleto: 'Dr' } } },
        { estado: 'cancelada', terapia: { id: 1, nombre: 'F', especialidad: 'F', precio: 50 }, medico: { id: 1, especialidad: 'F', usuario: { nombreCompleto: 'Dr' } } },
      ]);

      res = await request(app).get('/api/estadisticas/finanzas?mes=12&anio=2026').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.resumen.ingresosCompletados).toBe(50);
      expect(res.body.resumen.ingresosPerdidos).toBe(50);
    });

    it('cubre ramas de error en citas, médicos y horarios', async () => {
      const fechaFutura = fechaFuturaDias(5);
      const fechaCercana = fechaFuturaDias(0);

      // Citas errores: horarios-disponibles
      let res = await request(app)
        .get('/api/citas/horarios-disponibles?medicoId=1&fecha=bad')
        .set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(400);

      res = await request(app)
        .get(`/api/citas/horarios-disponibles?medicoId=abc&fecha=${fechaFutura}`)
        .set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(400);

      prismaMock.horarioAtencion.findMany.mockResolvedValueOnce([]);
      res = await request(app)
        .get(`/api/citas/horarios-disponibles?medicoId=1&fecha=${fechaFutura}`)
        .set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);

      prismaMock.horarioAtencion.findMany.mockResolvedValueOnce([{ diaSemana: 1, horaInicio: '08:00', horaFin: '08:30' }]);
      prismaMock.cita.findMany.mockResolvedValueOnce([]);
      res = await request(app)
        .get(`/api/citas/horarios-disponibles?medicoId=1&fecha=${fechaCercana}`)
        .set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(200);
      expect(res.body[0].disponible).toBe(false);

      // Citas errores: obtenerCitaPorId 404 y medico 403
      prismaMock.cita.findUnique.mockResolvedValueOnce(null);
      res = await request(app).get('/api/citas/99').set('Authorization', `Bearer ${pacienteToken}`);
      expect(res.status).toBe(404);

      prismaMock.cita.findUnique.mockResolvedValueOnce({ id: 1, pacienteId: 2, medicoId: 99, fecha: new Date(), hora: '10:00' });
      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      res = await request(app).get('/api/citas/1').set('Authorization', `Bearer ${medicoToken}`);
      expect(res.status).toBe(403);

      // Citas errores: crearCita
      res = await request(app)
        .post('/api/citas')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({ medicoId: 1, terapiaId: 1, fecha: 'bad', hora: '09:00', sintomas: 'Dolor lumbar fuerte' });
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/citas')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({ medicoId: 1, terapiaId: 1, fecha: fechaFutura, hora: 'bad', sintomas: 'Dolor lumbar fuerte' });
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/citas')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({ medicoId: 1, terapiaId: 1, fecha: fechaFutura, hora: '09:00', sintomas: 'corto' });
      expect(res.status).toBe(400);

      res = await request(app)
        .post('/api/citas')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({ medicoId: 1, terapiaId: 1, fecha: fechaCercana, hora: '00:00', sintomas: 'Dolor lumbar fuerte' });
      expect(res.status).toBe(400);

      prismaMock.cita.findFirst.mockResolvedValueOnce({ id: 2 });
      res = await request(app)
        .post('/api/citas')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({ medicoId: 1, terapiaId: 1, fecha: fechaFutura, hora: '09:00', sintomas: 'Dolor lumbar fuerte' });
      expect(res.status).toBe(409);

      prismaMock.cita.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 3 });
      res = await request(app)
        .post('/api/citas')
        .set('Authorization', `Bearer ${pacienteToken}`)
        .send({ medicoId: 1, terapiaId: 1, fecha: fechaFutura, hora: '09:00', sintomas: 'Dolor lumbar fuerte' });
      expect(res.status).toBe(409);

      // Citas errores: actualizar y cancelar
      prismaMock.cita.findUnique.mockResolvedValueOnce(null);
      res = await request(app).put('/api/citas/99').set('Authorization', `Bearer ${adminToken}`).send({ estado: 'confirmada' });
      expect(res.status).toBe(404);

      prismaMock.cita.findUnique.mockResolvedValueOnce({ id: 1, medicoId: 99 });
      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      res = await request(app).put('/api/citas/1').set('Authorization', `Bearer ${medicoToken}`).send({ estado: 'confirmada' });
      expect(res.status).toBe(403);

      prismaMock.cita.findUnique.mockResolvedValueOnce(null);
      res = await request(app).delete('/api/citas/99').set('Authorization', `Bearer ${pacienteToken}`).send({ motivo: 'X' });
      expect(res.status).toBe(404);

      prismaMock.cita.findUnique.mockResolvedValueOnce({ id: 1, pacienteId: 99, estado: 'pendiente', fecha: new Date(), hora: '10:00' });
      res = await request(app).delete('/api/citas/1').set('Authorization', `Bearer ${pacienteToken}`).send({ motivo: 'X' });
      expect(res.status).toBe(403);

      prismaMock.cita.findUnique.mockResolvedValueOnce({ id: 1, pacienteId: 2, estado: 'completada', fecha: new Date(), hora: '10:00' });
      res = await request(app).delete('/api/citas/1').set('Authorization', `Bearer ${pacienteToken}`).send({ motivo: 'X' });
      expect(res.status).toBe(400);

      prismaMock.cita.findUnique.mockResolvedValueOnce({ id: 1, pacienteId: 2, estado: 'pendiente', fecha: new Date(`${fechaCercana}T00:00:00Z`), hora: '00:00' });
      res = await request(app).delete('/api/citas/1').set('Authorization', `Bearer ${pacienteToken}`).send({ motivo: 'X' });
      expect(res.status).toBe(400);

      // Médicos errores: crearMedico
      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ usuarioId: 'abc', especialidad: 'F', numeroLicencia: 'L1' });
      expect(res.status).toBe(400);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      prismaMock.usuario.findUnique.mockResolvedValueOnce(null);
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ usuarioId: 99, especialidad: 'F', numeroLicencia: 'L1' });
      expect(res.status).toBe(404);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce(sampleMedico);
      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 5, rol: 'medico' });
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ usuarioId: 5, especialidad: 'F', numeroLicencia: 'L1' });
      expect(res.status).toBe(409);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ especialidad: 'F', numeroLicencia: 'L1' });
      expect(res.status).toBe(400);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cedula: 'bad', nombreCompleto: 'Dr', password: 'password123', especialidad: 'F', numeroLicencia: 'L1' });
      expect(res.status).toBe(400);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cedula: '1713175071', nombreCompleto: 'Dr', password: '123', especialidad: 'F', numeroLicencia: 'L1' });
      expect(res.status).toBe(400);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 5 });
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cedula: '1713175071', nombreCompleto: 'Dr', password: 'password123', especialidad: 'F', numeroLicencia: 'L1' });
      expect(res.status).toBe(409);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      prismaMock.usuario.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 5 });
      res = await request(app)
        .post('/api/medicos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cedula: '1713175071', nombreCompleto: 'Dr', email: 'dup@flova.com', password: 'password123', especialidad: 'F', numeroLicencia: 'L1' });
      expect(res.status).toBe(409);

      // Médicos errores: actualizar y eliminar + horarios
      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico).mockResolvedValueOnce({ id: 99 });
      res = await request(app)
        .put('/api/medicos/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ numeroLicencia: 'OTRA' });
      expect(res.status).toBe(409);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      prismaMock.usuario.findUnique.mockResolvedValueOnce({ id: 99 });
      res = await request(app)
        .put('/api/medicos/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ email: 'otro@flova.com' });
      expect(res.status).toBe(409);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      res = await request(app)
        .put('/api/medicos/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ horariosAtencion: [{ diaSemana: 1, horaInicio: '14:00', horaFin: '10:00' }] });
      expect(res.status).toBe(400);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app).delete('/api/medicos/99').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app).get('/api/medicos/99/horarios');
      expect(res.status).toBe(404);

      prismaMock.medico.findUnique.mockResolvedValueOnce(null);
      res = await request(app).post('/api/medicos/99/horarios').set('Authorization', `Bearer ${adminToken}`).send({});
      expect(res.status).toBe(404);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      res = await request(app)
        .post('/api/medicos/1/horarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ diaSemana: 8, horaInicio: '08:00', horaFin: '12:00' });
      expect(res.status).toBe(400);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      res = await request(app)
        .post('/api/medicos/1/horarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ diaSemana: 1, horaInicio: 'bad', horaFin: '12:00' });
      expect(res.status).toBe(400);

      prismaMock.medico.findUnique.mockResolvedValueOnce(sampleMedico);
      res = await request(app)
        .post('/api/medicos/1/horarios')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ diaSemana: 1, horaInicio: '14:00', horaFin: '12:00' });
      expect(res.status).toBe(400);

      prismaMock.horarioAtencion.findUnique.mockResolvedValueOnce(null);
      res = await request(app)
        .put('/api/medicos/1/horarios/99')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ horaFin: '13:00' });
      expect(res.status).toBe(404);

      prismaMock.horarioAtencion.findUnique.mockResolvedValueOnce(null);
      res = await request(app)
        .delete('/api/medicos/1/horarios/99')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });
  });
});
