import React, { useEffect, useState } from 'react';
import { citasApi } from '../../api/citas.api';
import { Cita, EstadoCita } from '../../types/modelos';
import { EstadoBadge } from '../../components/EstadoBadge';

export const AgendaMedicoPage: React.FC = () => {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [notas, setNotas] = useState<Record<number, string>>({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = async () => {
    setCargando(true);
    try {
      const lista = await citasApi.listar();
      setCitas(lista);
      const mapaNotas: Record<number, string> = {};
      lista.forEach((c) => {
        mapaNotas[c.id] = c.notasMedico || '';
      });
      setNotas(mapaNotas);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const actualizarEstado = async (id: number, estado: EstadoCita) => {
    setError('');
    setMensaje('');
    try {
      await citasApi.actualizar(id, { estado, notasMedico: notas[id] || '' });
      setMensaje(`Cita #${id} actualizada a ${estado}.`);
      await cargar();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Agenda del médico</h1>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          {mensaje}
        </div>
      )}

      {cargando ? (
        <p className="text-slate-500">Cargando agenda...</p>
      ) : citas.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          No tienes citas asignadas.
        </div>
      ) : (
        <div className="space-y-4">
          {citas.map((cita) => (
            <div
              key={cita.id}
              className={`bg-white rounded-xl border border-slate-200 p-5 space-y-3 ${
                cita.estado === 'completada' ? 'completed' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-slate-900">{cita.paciente?.nombreCompleto}</h2>
                  <EstadoBadge estado={cita.estado} />
                </div>
                <span className="text-sm font-medium text-slate-600">
                  {cita.fecha} — {cita.hora}
                </span>
              </div>

              <p className="text-sm text-teal-700 font-medium">{cita.terapia?.nombre}</p>
              <p className="text-sm text-slate-600">Síntomas: {cita.sintomas}</p>

              <div className="space-y-2 pt-2">
                <label htmlFor={`notas-${cita.id}`} className="block text-xs font-medium text-slate-600">
                  Notas médicas
                </label>
                <textarea
                  id={`notas-${cita.id}`}
                  rows={2}
                  value={notas[cita.id] ?? ''}
                  onChange={(e) => setNotas({ ...notas, [cita.id]: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                {['pendiente', 'confirmada'].includes(cita.estado) && (
                  <div className="flex flex-wrap gap-2">
                    {cita.estado === 'pendiente' && (
                      <button
                        type="button"
                        onClick={() => actualizarEstado(cita.id, 'confirmada')}
                        className="px-3 py-1.5 text-sm bg-sky-600 hover:bg-sky-700 text-white rounded-lg cursor-pointer"
                      >
                        Confirmar cita
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Completar ${cita.sintomas}`}
                      onClick={() => actualizarEstado(cita.id, 'completada')}
                      className="px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer"
                    >
                      Completar cita
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
