import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const [cedula, setCedula] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!cedula.trim() || !password.trim()) {
      setError('La cédula y la contraseña son requeridas.');
      return;
    }

    setEnviando(true);
    try {
      const usuario = await iniciarSesion(cedula.trim(), password);
      if (usuario.rol === 'admin') navigate('/admin/dashboard');
      else if (usuario.rol === 'medico') navigate('/medico/agenda');
      else navigate('/paciente/citas');
    } catch (err: any) {
      setError(err.message || 'Credenciales incorrectas.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
      <div className="flex items-center gap-2 text-teal-700 mb-6">
        <HeartPulse className="w-7 h-7 text-teal-600" />
        <h1 className="text-2xl font-bold text-slate-900">Iniciar sesión en Flova</h1>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm"
        >
          {error}
        </div>
      )}

      <form onSubmit={manejarSubmit} className="space-y-4">
        <div>
          <label htmlFor="cedula" className="block text-sm font-medium text-slate-700 mb-1">
            Cédula
          </label>
          <input
            id="cedula"
            type="text"
            value={cedula}
            onChange={(e) => setCedula(e.target.value)}
            placeholder="Ej: 1234567890 o admin"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors cursor-pointer"
        >
          {enviando ? 'Ingresando...' : 'Iniciar sesión'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="text-teal-600 font-medium hover:underline">
          Regístrate aquí
        </Link>
      </p>
    </div>
  );
};
