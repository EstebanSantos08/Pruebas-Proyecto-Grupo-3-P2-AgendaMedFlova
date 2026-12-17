import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { citasApi } from '../../api/citas.api';
import { Cita } from '../../types/modelos';
import { EstadoBadge } from '../../components/EstadoBadge';
import { useAuth } from '../../context/AuthContext';

export const MisCitasPage: React.FC = () => {
  const { usuario } = useAuth();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [citaCancelarId, setCitaCancelarId] = useState<number | null>(null);
  const [motivo, setMotivo] = useState('');

  const cargarCitas = async () => {
    setCargando(true);
    try {
      const lista = await citasApi.listar(estadoFiltro ? { estado: estadoFiltro } : undefined);
      setCitas(lista);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCitas();
  }, [estadoFiltro]);

  const completarCita = async (id: number) => {
    setError('');
    try {
      await citasApi.actualizar(id, { estado: 'completada' });
      await cargarCitas();
    } catch (err: any) {
      setError(err.message || 'No se pudo completar la cita.');
    }
  };

  const confirmarCancelacion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!citaCancelarId) return;
    setError('');
    try {
      await citasApi.cancelar(citaCancelarId, motivo.trim());
      setCitaCancelarId(null);
      setMotivo('');
      await cargarCitas();
    } catch (err: any) {
      setError(err.message || 'No se pudo cancelar la cita.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Mis citas</h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setEstadoFiltro('')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md cursor-pointer ${
                estadoFiltro === '' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Todas
            </button>
            <button
              type="button"
              onClick={() => setEstadoFiltro('pendiente')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md cursor-pointer ${
                estadoFiltro === 'pendiente' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Pendientes
            </button>
            <button
              type="button"
              onClick={() => setEstadoFiltro('completada')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md cursor-pointer ${
                estadoFiltro === 'completada' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Completadas
            </button>
          </div>
          <select
            aria-label="Filtrar por estado"
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="confirmada">Confirmada</option>
            <option value="completada">Completada</option>
            <option value="cancelada">Cancelada</option>
          </select>
          <Link
            to="/paciente/agendar"
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg"
          >
            Nueva cita
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="text-slate-500">Cargando citas...</p>
      ) : citas.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          No tienes citas registradas.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {citas.map((cita) => (
            <div
              key={cita.id}
              className={`bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                cita.estado === 'completada' ? 'completed' : ''
              }`}
            >
              <div className={`space-y-1 ${cita.estado === 'completada' ? 'completed' : ''}`}>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-slate-900">{cita.terapia?.nombre}</h2>
                  <EstadoBadge estado={cita.estado} />
                </div>
                <p className="text-sm text-slate-600">
                  Médico: <span className="font-medium">{cita.medico?.nombreCompleto}</span>
                </p>
                <p className="text-sm text-slate-600">
                  Fecha: <span className="font-medium">{cita.fecha}</span> a las <span className="font-medium">{cita.hora}</span>
                </p>
                <p className="text-sm text-slate-500">Síntomas: {cita.sintomas}</p>
                {cita.notasMedico && (
                  <p className="text-sm text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">
                    Notas del médico: {cita.notasMedico}
                  </p>
                )}
              </div>

              {['pendiente', 'confirmada'].includes(cita.estado) && (
                <div className="flex items-center gap-2 self-start sm:self-center">
                  {(usuario?.rol === 'admin' || usuario?.rol === 'medico') && (
                    <button
                      type="button"
                      aria-label={`Completar ${cita.sintomas}`}
                      onClick={() => completarCita(cita.id)}
                      className="px-3 py-1.5 text-sm font-medium text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-50 cursor-pointer"
                    >
                      Completar
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Cancelar ${cita.sintomas}`}
                    onClick={() => setCitaCancelarId(cita.id)}
                    className="px-3 py-1.5 text-sm font-medium text-rose-600 border border-rose-200 rounded-lg hover:bg-rose-50 cursor-pointer"
                  >
                    Cancelar cita
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {citaCancelarId !== null && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-30">
          <form onSubmit={confirmarCancelacion} className="bg-white rounded-xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Cancelar cita</h3>
            <div>
              <label htmlFor="motivo-cancelacion" className="block text-sm font-medium text-slate-700 mb-1">
                Motivo de cancelación
              </label>
              <textarea
                id="motivo-cancelacion"
                required
                rows={3}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCitaCancelarId(null);
                  setMotivo('');
                }}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Volver
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer"
              >
                Confirmar cancelación
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
