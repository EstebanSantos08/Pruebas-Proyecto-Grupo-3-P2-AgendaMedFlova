import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const RegistroPage: React.FC = () => {
  const { registrar } = useAuth();
  const navigate = useNavigate();

  const [formulario, setFormulario] = useState({
    cedula: '',
    nombreCompleto: '',
    email: '',
    telefono: '',
    tipoSeguro: 'iess',
    password: '',
  });
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [enviando, setEnviando] = useState(false);

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setExito('');

    if (!formulario.cedula || !formulario.nombreCompleto || !formulario.password) {
      setError('Cédula, nombre completo y contraseña son obligatorios.');
      return;
    }

    setEnviando(true);
    try {
      await registrar(formulario);
      setExito('Registro exitoso. Redirigiendo al inicio de sesión...');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err: any) {
      setError(err.message || 'No se pudo completar el registro.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-6 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Registro de Paciente</h1>

      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {exito && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          {exito}
        </div>
      )}

      <form onSubmit={manejarSubmit} className="space-y-4">
        <div>
          <label htmlFor="reg-cedula" className="block text-sm font-medium text-slate-700 mb-1">
            Cédula
          </label>
          <input
            id="reg-cedula"
            type="text"
            value={formulario.cedula}
            onChange={(e) => setFormulario({ ...formulario, cedula: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <label htmlFor="reg-nombre" className="block text-sm font-medium text-slate-700 mb-1">
            Nombre completo
          </label>
          <input
            id="reg-nombre"
            type="text"
            value={formulario.nombreCompleto}
            onChange={(e) => setFormulario({ ...formulario, nombreCompleto: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1">
              Correo electrónico
            </label>
            <input
              id="reg-email"
              type="email"
              value={formulario.email}
              onChange={(e) => setFormulario({ ...formulario, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label htmlFor="reg-telefono" className="block text-sm font-medium text-slate-700 mb-1">
              Teléfono
            </label>
            <input
              id="reg-telefono"
              type="text"
              value={formulario.telefono}
              onChange={(e) => setFormulario({ ...formulario, telefono: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="reg-seguro" className="block text-sm font-medium text-slate-700 mb-1">
              Tipo de seguro
            </label>
            <select
              id="reg-seguro"
              value={formulario.tipoSeguro}
              onChange={(e) => setFormulario({ ...formulario, tipoSeguro: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="iess">IESS</option>
              <option value="privado">Privado</option>
              <option value="issfa">ISSFA</option>
              <option value="ninguno">Ninguno</option>
            </select>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1">
              Contraseña
            </label>
            <input
              id="reg-password"
              type="password"
              value={formulario.password}
              onChange={(e) => setFormulario({ ...formulario, password: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors cursor-pointer"
        >
          {enviando ? 'Registrando...' : 'Crear cuenta'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="text-teal-600 font-medium hover:underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
};
