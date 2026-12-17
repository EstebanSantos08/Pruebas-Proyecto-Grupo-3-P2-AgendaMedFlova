import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { peticionApi, guardarToken, obtenerTokenGuardado, eliminarToken } from '../src/api/cliente';
import { ejecutarPeticionLocal, ErrorApiLocal } from '../src/api/localStore';
import { authApi } from '../src/api/auth.api';
import { citasApi } from '../src/api/citas.api';
import { terapiasApi } from '../src/api/terapias.api';
import { medicosApi } from '../src/api/medicos.api';
import { usuariosApi } from '../src/api/usuarios.api';
import { estadisticasApi } from '../src/api/estadisticas.api';

function fechaFuturaDias(dias: number): string {
  const d = new Date(Date.now() + dias * 24 * 3600 * 1000);
  // Asegurar lunes-viernes
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

describe('cliente HTTP y wrappers API', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('gestiona token en localStorage', () => {
    expect(obtenerTokenGuardado()).toBeNull();
    guardarToken('abc');
    expect(obtenerTokenGuardado()).toBe('abc');
    eliminarToken();
    expect(obtenerTokenGuardado()).toBeNull();
  });

  it('ejecuta peticionApi por fetch y maneja 401 limpiando el token', async () => {
    guardarToken('tok-1');
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ estado: 'ok' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await peticionApi<{ estado: string }>('/salud');
    expect(res.estado).toBe('ok');
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/salud'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer tok-1' }),
      })
    );

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: 'No autorizado' }),
    });
    await expect(peticionApi('/auth/perfil')).rejects.toThrow('No autorizado');
    expect(obtenerTokenGuardado()).toBeNull();
  });

  it('invoca todos los wrappers *.api.ts en modo fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    vi.stubGlobal('fetch', fetchMock);

    await authApi.login('1234567890', 'password123');
    await authApi.registro({
      cedula: '1710034065',
      nombreCompleto: 'Test',
      tipoSeguro: 'iess',
      password: 'password123',
    });
    await authApi.perfil();
    await authApi.logout();

    await citasApi.listar({ estado: 'pendiente', fecha: '2026-12-20' });
    await citasApi.listar();
    await citasApi.horariosDisponibles(1, '2026-12-20');
    await citasApi.crear({ medicoId: 1, terapiaId: 1, fecha: '2026-12-20', hora: '09:00', sintomas: 'Dolor lumbar fuerte' });
    await citasApi.actualizar(1, { estado: 'confirmada', notasMedico: 'Ok' });
    await citasApi.cancelar(1, 'Motivo');

    await terapiasApi.listar({ especialidad: 'Fisioterapia', activa: true });
    await terapiasApi.listar();
    await terapiasApi.crear({ nombre: 'T', descripcion: 'D', especialidad: 'F', duracion: 30, precio: 20 });
    await terapiasApi.actualizar(1, { precio: 25 });
    await terapiasApi.eliminar(1);

    await medicosApi.listar('Fisioterapia');
    await medicosApi.listar();
    await medicosApi.obtenerPorId(1);

    await usuariosApi.listar('paciente');
    await usuariosApi.listar();
    await usuariosApi.actualizar(1, { nombreCompleto: 'Nombre' });
    await usuariosApi.eliminar(1);

    await estadisticasApi.admin();
    await estadisticasApi.finanzas(12, 2026);
    await estadisticasApi.finanzas();

    expect(fetchMock).toHaveBeenCalledTimes(25);
  });

  it('usa localStore cuando VITE_STORAGE_MODE=local y limpia token en 401', async () => {
    vi.stubEnv('VITE_STORAGE_MODE', 'local');
    const origWebdriver = navigator.webdriver;
    Object.defineProperty(navigator, 'webdriver', { value: false, configurable: true });

    try {
      const salud = await peticionApi<{ estado: string }>('/salud');
      expect(salud.estado).toBe('ok');

      guardarToken('token-invalido');
      await expect(peticionApi('/auth/perfil')).rejects.toThrow('Token inválido');
      expect(obtenerTokenGuardado()).toBeNull();
    } finally {
      Object.defineProperty(navigator, 'webdriver', { value: origWebdriver, configurable: true });
    }
  });
});

describe('localStore completo', () => {
  it('soporta auth, terapias, médicos, citas, usuarios y estadísticas', async () => {
    const salud = await ejecutarPeticionLocal<{ estado: string }>('/salud');
    expect(salud.estado).toBe('ok');

    // Login admin y paciente
    const loginAdmin = await ejecutarPeticionLocal<any>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ cedula: 'admin', password: 'admin123' }) }
    );
    const adminToken = loginAdmin.token;

    const loginPac = await ejecutarPeticionLocal<any>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ cedula: '1234567890', password: 'password123' }) }
    );
    const pacToken = loginPac.token;

    const loginMed = await ejecutarPeticionLocal<any>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ cedula: '1111111111', password: 'password123' }) }
    );
    const medToken = loginMed.token;

    // Registro válido + perfil
    const reg = await ejecutarPeticionLocal<any>(
      '/auth/registro',
      {
        method: 'POST',
        body: JSON.stringify({
          cedula: '1710034065',
          nombreCompleto: 'Lucía Test',
          email: 'lucia@test.com',
          telefono: '0991111111',
          tipoSeguro: 'iess',
          password: 'password123',
        }),
      }
    );
    expect(reg.usuario.cedula).toBe('1710034065');

    const perfil = await ejecutarPeticionLocal<any>('/auth/perfil', {}, pacToken);
    expect(perfil.cedula).toBe('1234567890');

    // Terapias CRUD
    const terapias = await ejecutarPeticionLocal<any[]>('/terapias?especialidad=Fisioterapia');
    expect(terapias.length).toBeGreaterThan(0);

    const tNueva = await ejecutarPeticionLocal<any>(
      '/terapias',
      {
        method: 'POST',
        body: JSON.stringify({
          nombre: 'Terapia Local',
          descripcion: 'Desc',
          especialidad: 'Fisioterapia',
          duracion: 45,
          precio: 35,
        }),
      },
      adminToken
    );
    const tId = tNueva.terapia.id;
    await ejecutarPeticionLocal(`/terapias/${tId}`);
    await ejecutarPeticionLocal(`/terapias/${tId}`, { method: 'PUT', body: JSON.stringify({ precio: 40 }) }, adminToken);

    // Médicos
    const medicos = await ejecutarPeticionLocal<any[]>('/medicos');
    expect(medicos.length).toBe(4);
    await ejecutarPeticionLocal('/medicos/especialidad/Fisioterapia');
    await ejecutarPeticionLocal('/medicos/1');

    // Citas CRUD + horarios
    const fecha = fechaFuturaDias(6);
    const horarios = await ejecutarPeticionLocal<any[]>(`/citas/horarios-disponibles?medicoId=1&fecha=${fecha}`, {}, pacToken);
    expect(horarios.length).toBeGreaterThan(0);

    const citaCreada = await ejecutarPeticionLocal<any>(
      '/citas',
      {
        method: 'POST',
        body: JSON.stringify({
          medicoId: 1,
          terapiaId: tId,
          fecha,
          hora: '09:00',
          sintomas: 'Dolor intenso de espalda baja',
        }),
      },
      pacToken
    );
    const citaId = citaCreada.cita.id;

    await ejecutarPeticionLocal(`/citas?estado=pendiente&fecha=${fecha}`, {}, pacToken);
    await ejecutarPeticionLocal('/citas', {}, medToken);
    await ejecutarPeticionLocal(`/citas/${citaId}`, {}, pacToken);
    await ejecutarPeticionLocal(`/citas/${citaId}`, { method: 'PUT', body: JSON.stringify({ estado: 'confirmada', notasMedico: 'Ok' }) }, medToken);
    await ejecutarPeticionLocal(`/citas/${citaId}`, { method: 'DELETE', body: JSON.stringify({ motivo: 'Viaje' }) }, pacToken);

    // Usuarios + estadísticas
    const usuarios = await ejecutarPeticionLocal<any[]>('/usuarios?rol=paciente', {}, adminToken);
    expect(usuarios.length).toBeGreaterThan(0);
    await ejecutarPeticionLocal(`/usuarios/${reg.usuario.id}`, {}, adminToken);
    await ejecutarPeticionLocal(`/usuarios/${reg.usuario.id}`, { method: 'PUT', body: JSON.stringify({ nombreCompleto: 'Lucía Editada' }) }, adminToken);

    const statsAdmin = await ejecutarPeticionLocal<any>('/estadisticas/admin', {}, adminToken);
    expect(statsAdmin.usuarios.total).toBeGreaterThan(0);

    const mes = new Date().getMonth() + 1;
    const anio = new Date().getFullYear();
    const statsFin = await ejecutarPeticionLocal<any>(`/estadisticas/finanzas?mes=${mes}&anio=${anio}`, {}, adminToken);
    expect(statsFin.resumen.cantidadCitas.total).toBeGreaterThan(0);

    // Limpieza
    await ejecutarPeticionLocal(`/usuarios/${reg.usuario.id}`, { method: 'DELETE' }, adminToken);
    await ejecutarPeticionLocal(`/terapias/${tId}`, { method: 'DELETE' }, adminToken);
    await ejecutarPeticionLocal('/auth/logout', { method: 'POST' }, pacToken);
    await expect(ejecutarPeticionLocal('/auth/perfil', {}, pacToken)).rejects.toThrow(ErrorApiLocal);
  });

  it('valida errores de entrada, permisos y rutas inexistentes en localStore', async () => {
    const loginPac = await ejecutarPeticionLocal<any>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ cedula: '1234567890', password: 'password123' }) }
    );
    const pacToken = loginPac.token;

    await expect(ejecutarPeticionLocal('/auth/login', { method: 'POST', body: JSON.stringify({ cedula: 'x', password: 'y' }) })).rejects.toThrow('Usuario no encontrado');
    await expect(ejecutarPeticionLocal('/auth/login', { method: 'POST', body: JSON.stringify({ cedula: 'admin', password: 'bad' }) })).rejects.toThrow('Contraseña incorrecta');
    await expect(ejecutarPeticionLocal('/auth/registro', { method: 'POST', body: JSON.stringify({ cedula: '0000000000', nombreCompleto: 'A', tipoSeguro: 'iess', password: 'password123' }) })).rejects.toThrow('Cédula ecuatoriana inválida');
    await expect(ejecutarPeticionLocal('/terapias', { method: 'POST', body: '{}' }, pacToken)).rejects.toThrow('No tienes permisos');
    await expect(ejecutarPeticionLocal('/medicos/999')).rejects.toThrow('Médico no encontrado');
    await expect(ejecutarPeticionLocal('/citas/horarios-disponibles', {}, pacToken)).rejects.toThrow('requeridos');
    await expect(ejecutarPeticionLocal('/citas/horarios-disponibles?medicoId=1&fecha=bad', {}, pacToken)).rejects.toThrow('Formato de fecha');
    await expect(ejecutarPeticionLocal('/citas/horarios-disponibles?medicoId=abc&fecha=2026-12-23', {}, pacToken)).rejects.toThrow('número válido');
    await expect(ejecutarPeticionLocal('/citas', { method: 'POST', body: '{}' }, pacToken)).rejects.toThrow('obligatorios');
    await expect(ejecutarPeticionLocal('/citas', { method: 'POST', body: JSON.stringify({ medicoId: 1, terapiaId: 1, fecha: '2026-12-23', hora: '09:00', sintomas: 'corto' }) }, pacToken)).rejects.toThrow('10 caracteres');
    await expect(ejecutarPeticionLocal('/citas/999', {}, pacToken)).rejects.toThrow('Cita no encontrada');
    await expect(ejecutarPeticionLocal('/usuarios/999', {}, pacToken)).rejects.toThrow('No tienes permiso');
    await expect(ejecutarPeticionLocal('/terapias/999')).rejects.toThrow('Terapia no encontrada');
    await expect(ejecutarPeticionLocal('/estadisticas/admin', {}, pacToken)).rejects.toThrow('No tienes permisos');
    await expect(ejecutarPeticionLocal('/ruta-desconocida')).rejects.toThrow('Endpoint local no soportado');

    const loginAdmin = await ejecutarPeticionLocal<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ cedula: 'admin', password: 'admin123' }),
    });
    const adminToken = loginAdmin.token;

    await expect(ejecutarPeticionLocal('/auth/registro', { method: 'POST', body: JSON.stringify({ cedula: '1710034065', nombreCompleto: 'A', tipoSeguro: 'iess', password: '123' }) })).rejects.toThrow('6 caracteres');
    await expect(ejecutarPeticionLocal('/auth/registro', { method: 'POST', body: JSON.stringify({ cedula: '1234567890', nombreCompleto: 'A', tipoSeguro: 'iess', password: 'password123' }) })).rejects.toThrow('Ya existe un usuario registrado con esta cédula');
    await expect(ejecutarPeticionLocal('/auth/registro', { method: 'POST', body: JSON.stringify({ cedula: '1710034065', nombreCompleto: 'A', email: 'juan.perez@email.com', tipoSeguro: 'iess', password: 'password123' }) })).rejects.toThrow('correo');
    await expect(ejecutarPeticionLocal('/terapias', { method: 'POST', body: JSON.stringify({ nombre: 'T', descripcion: 'D', especialidad: 'F', duracion: -5, precio: 10 }) }, adminToken)).rejects.toThrow('mayor a 0');
    await expect(ejecutarPeticionLocal('/terapias', { method: 'POST', body: JSON.stringify({ nombre: 'T', descripcion: 'D', especialidad: 'F', duracion: 30, precio: -1 }) }, adminToken)).rejects.toThrow('negativo');
    await expect(ejecutarPeticionLocal('/terapias/999', { method: 'PUT', body: '{}' }, adminToken)).rejects.toThrow('Terapia no encontrada');
    await expect(ejecutarPeticionLocal('/terapias/999', { method: 'DELETE' }, adminToken)).rejects.toThrow('Terapia no encontrada');
    await expect(ejecutarPeticionLocal('/citas', { method: 'POST', body: JSON.stringify({ medicoId: 1, terapiaId: 1, fecha: 'bad', hora: '09:00', sintomas: 'Dolor lumbar fuerte' }) }, pacToken)).rejects.toThrow('Formato de fecha');
    await expect(ejecutarPeticionLocal('/citas', { method: 'POST', body: JSON.stringify({ medicoId: 1, terapiaId: 1, fecha: '2026-12-23', hora: 'bad', sintomas: 'Dolor lumbar fuerte' }) }, pacToken)).rejects.toThrow('Formato de hora');
    await expect(ejecutarPeticionLocal('/citas/1', { method: 'DELETE', body: '{}' }, pacToken)).rejects.toThrow('motivo');
    await expect(ejecutarPeticionLocal('/usuarios/2', { method: 'PUT', body: JSON.stringify({ rol: 'admin' }) }, pacToken)).rejects.toThrow('administradores');
    await expect(ejecutarPeticionLocal('/usuarios/999', { method: 'DELETE' }, adminToken)).rejects.toThrow('Usuario no encontrado');
  });
});
