import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usuariosApi } from '../../api/usuarios.api';

export const PerfilPage: React.FC = () => {
  const { usuario, recargarPerfil } = useAuth();
  const [nombreCompleto, setNombreCompleto] = useState(usuario?.nombreCompleto || '');
  const [email, setEmail] = useState(usuario?.email || '');
  const [telefono, setTelefono] = useState(usuario?.telefono || '');
  const [tipoSeguro, setTipoSeguro] = useState(usuario?.tipoSeguro || 'iess');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    setError('');
    setMensaje('');

    try {
      await usuariosApi.actualizar(usuario.id, {
        nombreCompleto,
        email,
        telefono,
        tipoSeguro,
      });
      await recargarPerfil();
      setMensaje('Perfil actualizado correctamente.');
    } catch (err: any) {
      setError(err.message || 'Error al actualizar el perfil.');
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Mi perfil</h1>

      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          {mensaje}
        </div>
      )}

      <form onSubmit={manejarSubmit} className="space-y-4">
        <div>
          <label htmlFor="perfil-cedula" className="block text-sm font-medium text-slate-700 mb-1">
            Cédula
          </label>
          <input
            id="perfil-cedula"
            type="text"
            disabled
            value={usuario?.cedula || ''}
            className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500"
          />
        </div>

        <div>
          <label htmlFor="perfil-nombre" className="block text-sm font-medium text-slate-700 mb-1">
            Nombre completo
          </label>
          <input
            id="perfil-nombre"
            type="text"
            value={nombreCompleto}
            onChange={(e) => setNombreCompleto(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label htmlFor="perfil-email" className="block text-sm font-medium text-slate-700 mb-1">
            Correo electrónico
          </label>
          <input
            id="perfil-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label htmlFor="perfil-telefono" className="block text-sm font-medium text-slate-700 mb-1">
            Teléfono
          </label>
          <input
            id="perfil-telefono"
            type="text"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label htmlFor="perfil-seguro" className="block text-sm font-medium text-slate-700 mb-1">
            Tipo de seguro
          </label>
          <select
            id="perfil-seguro"
            value={tipoSeguro}
            onChange={(e) => setTipoSeguro(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          >
            <option value="iess">IESS</option>
            <option value="privado">Privado</option>
            <option value="issfa">ISSFA</option>
            <option value="ninguno">Ninguno</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg cursor-pointer"
        >
          Guardar cambios
        </button>
      </form>
    </div>
  );
};
