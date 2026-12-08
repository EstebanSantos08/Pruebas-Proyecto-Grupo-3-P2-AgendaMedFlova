import React, { useEffect, useState } from 'react';
import { usuariosApi } from '../../api/usuarios.api';
import { Usuario } from '../../types/modelos';

export const UsuariosAdminPage: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [rolFiltro, setRolFiltro] = useState('');
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      const lista = await usuariosApi.listar(rolFiltro || undefined);
      setUsuarios(lista);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    cargar();
  }, [rolFiltro]);

  const manejarEliminar = async (id: number) => {
    try {
      await usuariosApi.eliminar(id);
      await cargar();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Gestión de Usuarios</h1>
        <select
          aria-label="Filtrar usuarios por rol"
          value={rolFiltro}
          onChange={(e) => setRolFiltro(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
        >
          <option value="">Todos los roles</option>
          <option value="paciente">Pacientes</option>
          <option value="medico">Médicos</option>
          <option value="admin">Administradores</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Cédula</th>
              <th className="py-3 px-4">Nombre</th>
              <th className="py-3 px-4">Correo</th>
              <th className="py-3 px-4">Rol</th>
              <th className="py-3 px-4">Seguro</th>
              <th className="py-3 px-4">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="py-3 px-4 font-mono text-xs">{u.cedula}</td>
                <td className="py-3 px-4 font-medium">{u.nombreCompleto}</td>
                <td className="py-3 px-4 text-slate-600">{u.email || '—'}</td>
                <td className="py-3 px-4 capitalize">{u.rol}</td>
                <td className="py-3 px-4 uppercase">{u.tipoSeguro}</td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => manejarEliminar(u.id)}
                    className="text-rose-600 hover:underline cursor-pointer"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
