import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Calendar, HeartPulse, LayoutDashboard, LogOut, Stethoscope, User, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const manejarLogout = async () => {
    await cerrarSesion();
    navigate('/login');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 text-teal-700 font-bold text-xl">
            <HeartPulse className="w-6 h-6 text-teal-600" />
            <span>Flova</span>
          </Link>

          <nav className="flex items-center gap-1 overflow-x-auto">
            <NavLink to="/" end className={linkClass}>
              Inicio
            </NavLink>

            {usuario?.rol === 'paciente' && (
              <>
                <NavLink to="/paciente/agendar" className={linkClass}>
                  <Calendar className="w-4 h-4" />
                  Agendar cita
                </NavLink>
                <NavLink to="/paciente/citas" className={linkClass}>
                  Mis citas
                </NavLink>
                <NavLink to="/paciente/perfil" className={linkClass}>
                  <User className="w-4 h-4" />
                  Mi perfil
                </NavLink>
              </>
            )}

            {usuario?.rol === 'medico' && (
              <NavLink to="/medico/agenda" className={linkClass}>
                <Stethoscope className="w-4 h-4" />
                Mi agenda
              </NavLink>
            )}

            {usuario?.rol === 'admin' && (
              <>
                <NavLink to="/admin/dashboard" className={linkClass}>
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </NavLink>
                <NavLink to="/paciente/citas" className={linkClass}>
                  Citas
                </NavLink>
                <NavLink to="/admin/terapias" className={linkClass}>
                  Terapias
                </NavLink>
                <NavLink to="/admin/usuarios" className={linkClass}>
                  <Users className="w-4 h-4" />
                  Usuarios
                </NavLink>
              </>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {usuario ? (
              <>
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-semibold text-slate-800">{usuario.nombreCompleto}</p>
                  <p className="text-xs text-slate-500 capitalize">{usuario.rol}</p>
                </div>
                <button
                  type="button"
                  onClick={manejarLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Salir
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/registro"
                  className="px-3 py-2 rounded-lg text-sm font-medium bg-teal-600 text-white hover:bg-teal-700"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">{children}</main>
    </div>
  );
};
