import React, { useEffect, useState } from 'react';
import { estadisticasApi } from '../../api/estadisticas.api';
import { EstadisticasAdmin, EstadisticasFinancieras } from '../../types/modelos';
import { EstadoBadge } from '../../components/EstadoBadge';

export const DashboardPage: React.FC = () => {
  const [admin, setAdmin] = useState<EstadisticasAdmin | null>(null);
  const [finanzas, setFinanzas] = useState<EstadisticasFinancieras | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([estadisticasApi.admin(), estadisticasApi.finanzas()])
      .then(([a, f]) => {
        setAdmin(a);
        setFinanzas(f);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div role="alert" className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
        {error}
      </div>
    );
  }

  if (!admin || !finanzas) {
    return <p className="text-slate-500">Cargando estadísticas...</p>;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Panel de Administración</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">Usuarios totales</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{admin.usuarios.total}</p>
          <p className="text-xs text-slate-500 mt-1">
            {admin.usuarios.pacientes} pacientes · {admin.usuarios.medicos} médicos
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">Citas totales</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{admin.citas.total}</p>
          <p className="text-xs text-slate-500 mt-1">
            {admin.citas.pendientes} pendientes · {admin.citas.completadas} completadas
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">Terapias activas</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{admin.terapias.activas}</p>
          <p className="text-xs text-slate-500 mt-1">de {admin.terapias.total} registradas</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">Ingresos completados</p>
          <p className="text-3xl font-bold text-emerald-700 mt-1">
            ${finanzas.resumen.ingresosCompletados.toFixed(2)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Esperados: ${finanzas.resumen.ingresosTotal.toFixed(2)}
          </p>
        </div>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Citas recientes</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2 pr-4">Fecha</th>
                <th className="py-2 pr-4">Paciente</th>
                <th className="py-2 pr-4">Médico</th>
                <th className="py-2 pr-4">Terapia</th>
                <th className="py-2 pr-4">Estado</th>
                <th className="py-2">Precio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admin.citas.recientes.map((cita) => (
                <tr key={cita.id}>
                  <td className="py-2.5 pr-4">{cita.fecha} {cita.hora}</td>
                  <td className="py-2.5 pr-4 font-medium">{cita.paciente}</td>
                  <td className="py-2.5 pr-4">{cita.medico}</td>
                  <td className="py-2.5 pr-4">{cita.terapia}</td>
                  <td className="py-2.5 pr-4"><EstadoBadge estado={cita.estado} /></td>
                  <td className="py-2.5 font-medium">${cita.precio.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
