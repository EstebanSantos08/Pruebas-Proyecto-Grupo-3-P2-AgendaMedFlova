import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { RutaProtegida } from './components/RutaProtegida';
import { InicioPage } from './pages/publico/InicioPage';
import { LoginPage } from './pages/publico/LoginPage';
import { RegistroPage } from './pages/publico/RegistroPage';
import { AgendarCitaPage } from './pages/paciente/AgendarCitaPage';
import { MisCitasPage } from './pages/paciente/MisCitasPage';
import { PerfilPage } from './pages/paciente/PerfilPage';
import { AgendaMedicoPage } from './pages/medico/AgendaMedicoPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { TerapiasAdminPage } from './pages/admin/TerapiasAdminPage';
import { UsuariosAdminPage } from './pages/admin/UsuariosAdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<InicioPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegistroPage />} />

            <Route
              path="/paciente/agendar"
              element={
                <RutaProtegida rolesPermitidos={['paciente']}>
                  <AgendarCitaPage />
                </RutaProtegida>
              }
            />
            <Route
              path="/paciente/citas"
              element={
                <RutaProtegida rolesPermitidos={['paciente']}>
                  <MisCitasPage />
                </RutaProtegida>
              }
            />
            <Route
              path="/paciente/perfil"
              element={
                <RutaProtegida rolesPermitidos={['paciente', 'medico', 'admin']}>
                  <PerfilPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/medico/agenda"
              element={
                <RutaProtegida rolesPermitidos={['medico']}>
                  <AgendaMedicoPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/admin/dashboard"
              element={
                <RutaProtegida rolesPermitidos={['admin']}>
                  <DashboardPage />
                </RutaProtegida>
              }
            />
            <Route
              path="/admin/terapias"
              element={
                <RutaProtegida rolesPermitidos={['admin']}>
                  <TerapiasAdminPage />
                </RutaProtegida>
              }
            />
            <Route
              path="/admin/usuarios"
              element={
                <RutaProtegida rolesPermitidos={['admin']}>
                  <UsuariosAdminPage />
                </RutaProtegida>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}
