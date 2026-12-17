import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext';
import { InicioPage } from '../src/pages/publico/InicioPage';
import { LoginPage } from '../src/pages/publico/LoginPage';
import { RegistroPage } from '../src/pages/publico/RegistroPage';
import { AgendarCitaPage } from '../src/pages/paciente/AgendarCitaPage';
import { MisCitasPage } from '../src/pages/paciente/MisCitasPage';
import { PerfilPage } from '../src/pages/paciente/PerfilPage';
import { AgendaMedicoPage } from '../src/pages/medico/AgendaMedicoPage';
import { DashboardPage } from '../src/pages/admin/DashboardPage';
import { TerapiasAdminPage } from '../src/pages/admin/TerapiasAdminPage';
import { UsuariosAdminPage } from '../src/pages/admin/UsuariosAdminPage';
import { authApi } from '../src/api/auth.api';
import { terapiasApi } from '../src/api/terapias.api';
import { medicosApi } from '../src/api/medicos.api';
import { citasApi } from '../src/api/citas.api';
import { usuariosApi } from '../src/api/usuarios.api';
import { estadisticasApi } from '../src/api/estadisticas.api';
import { guardarToken } from '../src/api/cliente';

vi.mock('../src/api/auth.api', () => ({
  authApi: {
    login: vi.fn(),
    registro: vi.fn(),
    perfil: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock('../src/api/terapias.api', () => ({
  terapiasApi: {
    listar: vi.fn(),
    crear: vi.fn(),
    actualizar: vi.fn(),
    eliminar: vi.fn(),
  },
}));

vi.mock('../src/api/medicos.api', () => ({
  medicosApi: {
    listar: vi.fn(),
    obtenerPorId: vi.fn(),
  },
}));

vi.mock('../src/api/citas.api', () => ({
  citasApi: {
    listar: vi.fn(),
    horariosDisponibles: vi.fn(),
    crear: vi.fn(),
    actualizar: vi.fn(),
    cancelar: vi.fn(),
  },
}));

vi.mock('../src/api/usuarios.api', () => ({
  usuariosApi: {
    listar: vi.fn(),
    actualizar: vi.fn(),
    eliminar: vi.fn(),
  },
}));

vi.mock('../src/api/estadisticas.api', () => ({
  estadisticasApi: {
    admin: vi.fn(),
    finanzas: vi.fn(),
  },
}));

const terapiaDemo = {
  id: 1,
  nombre: 'Fisioterapia Deportiva',
  descripcion: 'Rehabilitación',
  especialidad: 'Fisioterapia',
  duracion: 60,
  precio: 45,
  imagen: null,
  activa: true,
};

const medicoDemo = {
  id: 1,
  usuarioId: 5,
  nombreCompleto: 'Dr. Carlos Mendoza',
  cedula: '1111111111',
  email: 'carlos@flova.com',
  telefono: '0991111111',
  especialidad: 'Fisioterapia',
  numeroLicencia: 'MED-FIS-001',
  calificacion: 4.8,
  pacientesAtendidos: 245,
  horarioAtencion: [],
};

const citaDemo = {
  id: 1,
  pacienteId: 2,
  medicoId: 1,
  terapiaId: 1,
  fecha: '2026-12-23',
  hora: '09:00',
  estado: 'pendiente' as const,
  sintomas: 'Dolor lumbar persistente',
  tieneExamenes: false,
  examenes: [],
  motivoCancelacion: null,
  notasMedico: null,
  paciente: { id: 2, nombreCompleto: 'Juan Pérez', cedula: '1234567890', email: null, telefono: null, tipoSeguro: 'iess' },
  medico: { id: 1, nombreCompleto: 'Dr. Carlos Mendoza', especialidad: 'Fisioterapia', numeroLicencia: 'MED-FIS-001', calificacion: 4.8 },
  terapia: { id: 1, nombre: 'Fisioterapia Deportiva', descripcion: 'Rehab', especialidad: 'Fisioterapia', duracion: 60, precio: 45 },
};

describe('Páginas del Frontend', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('InicioPage muestra catálogo y filtra por especialidad', async () => {
    vi.mocked(terapiasApi.listar).mockResolvedValue([terapiaDemo]);
    vi.mocked(medicosApi.listar).mockResolvedValue([medicoDemo]);

    render(
      <MemoryRouter>
        <AuthProvider>
          <InicioPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Fisioterapia Deportiva')).toBeInTheDocument();
    expect(screen.getByText('Dr. Carlos Mendoza')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fisioterapia' }));
    expect(terapiasApi.listar).toHaveBeenCalledWith({ especialidad: 'Fisioterapia' });
  });

  it('LoginPage valida campos vacíos, error de API y login exitoso', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByRole('alert')).toHaveTextContent('La cédula y la contraseña son requeridas.');

    vi.mocked(authApi.login).mockRejectedValueOnce(new Error('Contraseña incorrecta'));
    await userEvent.type(screen.getByLabelText('Cédula'), 'admin');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'bad');
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Contraseña incorrecta');

    vi.mocked(authApi.login).mockResolvedValueOnce({
      message: 'ok',
      token: 'tok',
      usuario: {
        id: 1,
        cedula: 'admin',
        username: 'admin',
        nombreCompleto: 'Admin',
        email: null,
        telefono: null,
        tipoSeguro: 'ninguno',
        rol: 'admin',
        activo: true,
      },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await waitFor(() => expect(authApi.login).toHaveBeenCalledTimes(2));

    vi.mocked(authApi.login).mockResolvedValueOnce({
      message: 'ok',
      token: 'tok-med',
      usuario: {
        id: 5,
        cedula: '1111111111',
        username: '1111111111',
        nombreCompleto: 'Dr. Carlos',
        email: null,
        telefono: null,
        tipoSeguro: 'privado',
        rol: 'medico',
        activo: true,
      },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    vi.mocked(authApi.login).mockResolvedValueOnce({
      message: 'ok',
      token: 'tok-pac',
      usuario: {
        id: 2,
        cedula: '1234567890',
        username: '1234567890',
        nombreCompleto: 'Juan',
        email: null,
        telefono: null,
        tipoSeguro: 'iess',
        rol: 'paciente',
        activo: true,
      },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
  });

  it('RegistroPage valida campos obligatorios y registra paciente', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <RegistroPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByRole('alert')).toHaveTextContent('obligatorios');

    vi.mocked(authApi.registro).mockResolvedValueOnce({
      message: 'ok',
      usuario: {
        id: 10,
        cedula: '1710034065',
        username: '1710034065',
        nombreCompleto: 'Lucía',
        email: null,
        telefono: null,
        tipoSeguro: 'iess',
        rol: 'paciente',
        activo: true,
      },
    });

    await userEvent.type(screen.getByLabelText('Cédula'), '1710034065');
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Lucía');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'lucia@flova.com');
    await userEvent.type(screen.getByLabelText('Teléfono'), '0991234567');
    await userEvent.selectOptions(screen.getByLabelText('Tipo de seguro'), 'privado');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText(/Registro exitoso/)).toBeInTheDocument();

    vi.mocked(authApi.registro).mockRejectedValueOnce(new Error('Cédula duplicada'));
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Cédula duplicada');
  });

  it('AgendarCitaPage valida y agenda cita correctamente', async () => {
    vi.mocked(terapiasApi.listar).mockResolvedValue([terapiaDemo]);
    vi.mocked(medicosApi.listar).mockResolvedValue([medicoDemo]);
    vi.mocked(citasApi.horariosDisponibles).mockResolvedValue([
      { fecha: '2026-12-23', hora: '09:00', disponible: true, medicoId: 1 },
    ]);
    vi.mocked(citasApi.crear).mockResolvedValue({ message: 'ok', cita: citaDemo });

    render(
      <MemoryRouter>
        <AgendarCitaPage />
      </MemoryRouter>
    );

    expect(await screen.findByText(/Fisioterapia Deportiva/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Agendar cita' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Todos los campos son obligatorios');

    await userEvent.selectOptions(screen.getByLabelText('Terapia'), '1');
    await userEvent.selectOptions(screen.getByLabelText('Médico'), '1');
    await userEvent.type(screen.getByLabelText('Fecha'), '2026-12-23');
    expect(await screen.findByRole('option', { name: '09:00' })).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Hora'), '09:00');
    await userEvent.type(screen.getByLabelText('Síntomas'), 'corto');
    await userEvent.click(screen.getByRole('button', { name: 'Agendar cita' }));
    expect(screen.getByRole('alert')).toHaveTextContent('10 caracteres');

    await userEvent.clear(screen.getByLabelText('Síntomas'));
    await userEvent.type(screen.getByLabelText('Síntomas'), 'Dolor lumbar persistente desde hace días.');
    await userEvent.click(screen.getByRole('button', { name: 'Agendar cita' }));

    expect(await screen.findByText('Cita agendada correctamente.')).toBeInTheDocument();
  });

  it('MisCitasPage lista, filtra, completa y cancela citas', async () => {
    guardarToken('tok-adm');
    vi.mocked(authApi.perfil).mockResolvedValue({
      id: 1,
      cedula: 'admin',
      username: 'admin',
      nombreCompleto: 'Admin',
      email: null,
      telefono: null,
      tipoSeguro: 'ninguno',
      rol: 'admin',
      activo: true,
    });
    vi.mocked(citasApi.listar).mockResolvedValue([citaDemo]);
    vi.mocked(citasApi.actualizar).mockResolvedValue({ message: 'ok', cita: { ...citaDemo, estado: 'completada' } });
    vi.mocked(citasApi.cancelar).mockResolvedValue({ message: 'ok', cita: { ...citaDemo, estado: 'cancelada' } });

    render(
      <MemoryRouter>
        <AuthProvider>
          <MisCitasPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Dolor lumbar persistente/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Completar Dolor lumbar persistente' }));
    await waitFor(() => expect(citasApi.actualizar).toHaveBeenCalledWith(1, { estado: 'completada' }));

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar Dolor lumbar persistente' }));
    await userEvent.type(screen.getByLabelText('Motivo de cancelación'), 'Cambio de horario');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelación' }));
    await waitFor(() => expect(citasApi.cancelar).toHaveBeenCalledWith(1, 'Cambio de horario'));

    await userEvent.click(screen.getByRole('button', { name: 'Pendientes' }));
    await userEvent.click(screen.getByRole('button', { name: 'Completadas' }));
    await userEvent.click(screen.getByRole('button', { name: 'Todas' }));
    await userEvent.selectOptions(screen.getByLabelText('Filtrar por estado'), 'confirmada');

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar Dolor lumbar persistente' }));
    await userEvent.click(screen.getByRole('button', { name: 'Volver' }));
    expect(screen.queryByLabelText('Motivo de cancelación')).not.toBeInTheDocument();

    vi.mocked(citasApi.actualizar).mockRejectedValueOnce(new Error('Fallo al completar'));
    await userEvent.click(screen.getByRole('button', { name: 'Completar Dolor lumbar persistente' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Fallo al completar');

    vi.mocked(citasApi.cancelar).mockRejectedValueOnce(new Error('Fallo al cancelar'));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar Dolor lumbar persistente' }));
    await userEvent.type(screen.getByLabelText('Motivo de cancelación'), 'Otro motivo');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelación' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Fallo al cancelar');
  });

  it('PerfilPage actualiza datos del usuario', async () => {
    guardarToken('tok-pac');
    vi.mocked(authApi.perfil).mockResolvedValue({
      id: 2,
      cedula: '1234567890',
      username: '1234567890',
      nombreCompleto: 'Juan Pérez',
      email: 'juan@flova.com',
      telefono: '0991111111',
      tipoSeguro: 'iess',
      rol: 'paciente',
      activo: true,
    });
    vi.mocked(usuariosApi.actualizar).mockResolvedValue({
      message: 'ok',
      usuario: {
        id: 2,
        cedula: '1234567890',
        username: '1234567890',
        nombreCompleto: 'Juan Editado',
        email: 'juan@flova.com',
        telefono: '0991111111',
        tipoSeguro: 'iess',
        rol: 'paciente',
        activo: true,
      },
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <PerfilPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await screen.findByDisplayValue('1234567890');
    await userEvent.clear(screen.getByLabelText('Nombre completo'));
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Juan Editado');
    await userEvent.clear(screen.getByLabelText('Correo electrónico'));
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'nuevo@flova.com');
    await userEvent.clear(screen.getByLabelText('Teléfono'));
    await userEvent.type(screen.getByLabelText('Teléfono'), '0990000000');
    await userEvent.selectOptions(screen.getByLabelText('Tipo de seguro'), 'privado');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('Perfil actualizado correctamente.')).toBeInTheDocument();

    vi.mocked(usuariosApi.actualizar).mockRejectedValueOnce(new Error('Fallo al actualizar'));
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Fallo al actualizar');
  });

  it('AgendaMedicoPage confirma y completa citas con notas', async () => {
    vi.mocked(citasApi.listar).mockResolvedValue([citaDemo]);
    vi.mocked(citasApi.actualizar).mockResolvedValue({ message: 'ok', cita: { ...citaDemo, estado: 'confirmada' } });

    render(<AgendaMedicoPage />);
    expect(await screen.findByText('Juan Pérez')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Notas médicas'), 'Evaluación inicial');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar cita' }));
    expect(await screen.findByText(/Cita #1 actualizada a confirmada/)).toBeInTheDocument();

    vi.mocked(citasApi.actualizar).mockRejectedValueOnce(new Error('No se pudo actualizar'));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar cita' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo actualizar');
  });

  it('DashboardPage, TerapiasAdminPage y UsuariosAdminPage funcionan correctamente', async () => {
    vi.mocked(estadisticasApi.admin).mockResolvedValue({
      usuarios: { total: 8, pacientes: 3, medicos: 4, admins: 1, nuevosUltimos7Dias: 8 },
      citas: {
        total: 1,
        pendientes: 1,
        confirmadas: 0,
        completadas: 0,
        canceladas: 0,
        recientes: [
          { id: 1, fecha: '2026-12-23', hora: '09:00', estado: 'pendiente', paciente: 'Juan', medico: 'Dr. Carlos', terapia: 'Fisio', precio: 45 },
        ],
      },
      terapias: { total: 6, activas: 6 },
      finanzas: { ingresosEsperados: 45, ingresosCompletados: 0, ingresosPendientes: 45 },
    });
    vi.mocked(estadisticasApi.finanzas).mockResolvedValue({
      resumen: {
        ingresosCompletados: 100,
        ingresosConfirmados: 45,
        ingresosPendientes: 45,
        ingresosPerdidos: 0,
        ingresosTotal: 190,
        cantidadCitas: { completadas: 2, confirmadas: 1, pendientes: 1, canceladas: 0, total: 4 },
      },
      porTerapia: [],
      porMedico: [],
    });

    const { unmount } = render(<DashboardPage />);
    expect(await screen.findByText('Panel de Administración')).toBeInTheDocument();
    expect(screen.getByText('$100.00')).toBeInTheDocument();
    unmount();

    vi.mocked(estadisticasApi.admin).mockRejectedValueOnce(new Error('Sin estadísticas'));
    vi.mocked(estadisticasApi.finanzas).mockRejectedValueOnce(new Error('Sin finanzas'));
    const { unmount: unmountDashErr } = render(<DashboardPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Sin estadísticas');
    unmountDashErr();

    vi.mocked(terapiasApi.listar).mockResolvedValue([terapiaDemo]);
    vi.mocked(terapiasApi.crear).mockResolvedValue({ message: 'ok', terapia: terapiaDemo });
    vi.mocked(terapiasApi.eliminar).mockResolvedValue({ message: 'ok' });

    const { unmount: unmountTerapias } = render(<TerapiasAdminPage />);
    expect(await screen.findByText('Fisioterapia Deportiva')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Agregar terapia' }));
    expect(screen.getByRole('alert')).toHaveTextContent('obligatorios');

    await userEvent.type(screen.getByLabelText('Nombre de la terapia'), 'Nueva Terapia');
    await userEvent.type(screen.getByLabelText('Descripción'), 'Descripción nueva');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar terapia' }));
    expect(await screen.findByText('Terapia registrada correctamente.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Fisioterapia Deportiva' }));
    await waitFor(() => expect(terapiasApi.eliminar).toHaveBeenCalledWith(1));

    vi.mocked(terapiasApi.crear).mockRejectedValueOnce(new Error('Error creando terapia'));
    await userEvent.type(screen.getByLabelText('Nombre de la terapia'), 'Terapia Error');
    await userEvent.type(screen.getByLabelText('Descripción'), 'Desc');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar terapia' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Error creando terapia');

    vi.mocked(terapiasApi.eliminar).mockRejectedValueOnce(new Error('Error eliminando terapia'));
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Fisioterapia Deportiva' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Error eliminando terapia');
    unmountTerapias();

    vi.mocked(usuariosApi.listar).mockResolvedValue([
      {
        id: 2,
        cedula: '1234567890',
        username: '1234567890',
        nombreCompleto: 'Juan Pérez',
        email: 'juan@flova.com',
        telefono: '099',
        tipoSeguro: 'iess',
        rol: 'paciente',
        activo: true,
      },
    ]);
    vi.mocked(usuariosApi.eliminar).mockResolvedValue({ message: 'ok' });

    render(<UsuariosAdminPage />);
    expect(await screen.findByText('Juan Pérez')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Filtrar usuarios por rol'), 'paciente');
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    await waitFor(() => expect(usuariosApi.eliminar).toHaveBeenCalledWith(2));

    vi.mocked(usuariosApi.eliminar).mockRejectedValueOnce(new Error('Error eliminando usuario'));
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Error eliminando usuario');
  });
});
