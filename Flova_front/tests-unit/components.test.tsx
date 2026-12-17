import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { EstadoBadge } from '../src/components/EstadoBadge';
import { RutaProtegida } from '../src/components/RutaProtegida';
import { Layout } from '../src/components/Layout';
import { AuthProvider } from '../src/context/AuthContext';
import App from '../src/App';
import { authApi } from '../src/api/auth.api';
import { guardarToken } from '../src/api/cliente';
import { terapiasApi } from '../src/api/terapias.api';
import { medicosApi } from '../src/api/medicos.api';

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
    listar: vi.fn().mockResolvedValue([]),
    crear: vi.fn(),
    actualizar: vi.fn(),
    eliminar: vi.fn(),
  },
}));

vi.mock('../src/api/medicos.api', () => ({
  medicosApi: {
    listar: vi.fn().mockResolvedValue([]),
    obtenerPorId: vi.fn(),
  },
}));

describe('Componentes y AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza EstadoBadge para cada estado', () => {
    const { rerender } = render(<EstadoBadge estado="pendiente" />);
    expect(screen.getByText('pendiente')).toBeInTheDocument();
    rerender(<EstadoBadge estado="confirmada" />);
    expect(screen.getByText('confirmada')).toBeInTheDocument();
    rerender(<EstadoBadge estado="completada" />);
    expect(screen.getByText('completada')).toBeInTheDocument();
    rerender(<EstadoBadge estado="cancelada" />);
    expect(screen.getByText('cancelada')).toBeInTheDocument();
  });

  it('AuthContext carga perfil con token válido y limpia token si falla', async () => {
    guardarToken('tok-ok');
    vi.mocked(authApi.perfil).mockResolvedValueOnce({
      id: 2,
      cedula: '1234567890',
      username: '1234567890',
      nombreCompleto: 'Juan Pérez',
      email: null,
      telefono: null,
      tipoSeguro: 'iess',
      rol: 'paciente',
      activo: true,
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <Layout>
            <div>Contenido</div>
          </Layout>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Juan Pérez')).toBeInTheDocument();
    expect(screen.getByText('Mis citas')).toBeInTheDocument();

    vi.mocked(authApi.logout).mockResolvedValueOnce({ message: 'ok' });
    await userEvent.click(screen.getByRole('button', { name: /Salir/i }));
    await waitFor(() => expect(screen.getByText('Iniciar sesión')).toBeInTheDocument());
  });

  it('AuthContext maneja error de perfil al iniciar', async () => {
    guardarToken('tok-bad');
    vi.mocked(authApi.perfil).mockRejectedValueOnce(new Error('Expirado'));

    render(
      <MemoryRouter>
        <AuthProvider>
          <RutaProtegida rolesPermitidos={['paciente']}>
            <div>Privado</div>
          </RutaProtegida>
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.queryByText('Cargando sesión...')).not.toBeInTheDocument());
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
  });

  it('Layout muestra navegación según rol medico y admin', async () => {
    guardarToken('tok-med');
    vi.mocked(authApi.perfil).mockResolvedValueOnce({
      id: 5,
      cedula: '1111111111',
      username: '1111111111',
      nombreCompleto: 'Dr. Carlos',
      email: null,
      telefono: null,
      tipoSeguro: 'privado',
      rol: 'medico',
      activo: true,
    });

    const { unmount } = render(
      <MemoryRouter>
        <AuthProvider>
          <Layout>
            <div>Medico</div>
          </Layout>
        </AuthProvider>
      </MemoryRouter>
    );
    expect(await screen.findByText('Mi agenda')).toBeInTheDocument();
    unmount();

    guardarToken('tok-adm');
    vi.mocked(authApi.perfil).mockResolvedValueOnce({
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

    render(
      <MemoryRouter>
        <AuthProvider>
          <Layout>
            <div>Admin</div>
          </Layout>
        </AuthProvider>
      </MemoryRouter>
    );
    expect(await screen.findByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Usuarios')).toBeInTheDocument();
  });

  it('RutaProtegida permite rol autorizado y redirige rol no autorizado', async () => {
    guardarToken('tok-med');
    vi.mocked(authApi.perfil).mockResolvedValue({
      id: 5,
      cedula: '1111111111',
      username: '1111111111',
      nombreCompleto: 'Dr. Carlos',
      email: null,
      telefono: null,
      tipoSeguro: 'privado',
      rol: 'medico',
      activo: true,
    });

    const { unmount } = render(
      <MemoryRouter>
        <AuthProvider>
          <RutaProtegida rolesPermitidos={['medico']}>
            <div>Contenido Medico</div>
          </RutaProtegida>
        </AuthProvider>
      </MemoryRouter>
    );
    expect(await screen.findByText('Contenido Medico')).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter>
        <AuthProvider>
          <RutaProtegida rolesPermitidos={['paciente']}>
            <div>Solo Paciente</div>
          </RutaProtegida>
        </AuthProvider>
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.queryByText('Cargando sesión...')).not.toBeInTheDocument());
    expect(screen.queryByText('Solo Paciente')).not.toBeInTheDocument();
  });

  it('App renderiza rutas principales', async () => {
    vi.mocked(terapiasApi.listar).mockResolvedValueOnce([]);
    vi.mocked(medicosApi.listar).mockResolvedValueOnce([]);
    render(<App />);
    expect(await screen.findByText('Sistema de Citas Médicas Flova')).toBeInTheDocument();
  });
});
