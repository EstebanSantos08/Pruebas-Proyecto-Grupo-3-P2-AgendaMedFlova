import React, { useEffect, useState } from 'react';
import { citasApi } from '../../api/citas.api';
import { medicosApi } from '../../api/medicos.api';
import { terapiasApi } from '../../api/terapias.api';
import { HorarioDisponible, Medico, Terapia } from '../../types/modelos';

export const AgendarCitaPage: React.FC = () => {
  const [terapias, setTerapias] = useState<Terapia[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [horarios, setHorarios] = useState<HorarioDisponible[]>([]);

  const [terapiaId, setTerapiaId] = useState('');
  const [medicoId, setMedicoId] = useState('');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [sintomas, setSintomas] = useState('');

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    Promise.all([terapiasApi.listar(), medicosApi.listar()])
      .then(([t, m]) => {
        setTerapias(t);
        setMedicos(m);
      })
      .catch((err) => setError(err.message));
  }, []);

  const terapiaSeleccionada = terapias.find((t) => String(t.id) === terapiaId);
  const medicosFiltrados = terapiaSeleccionada
    ? medicos.filter((m) => m.especialidad === terapiaSeleccionada.especialidad)
    : medicos;

  useEffect(() => {
    if (!medicoId || !fecha) {
      setHorarios([]);
      return;
    }
    citasApi
      .horariosDisponibles(Number(medicoId), fecha)
      .then((lista) => setHorarios(lista))
      .catch(() => setHorarios([]));
  }, [medicoId, fecha]);

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!terapiaId || !medicoId || !fecha || !hora || !sintomas.trim()) {
      setError('Todos los campos son obligatorios para agendar la cita.');
      return;
    }

    if (sintomas.trim().length < 10) {
      setError('Los síntomas deben tener al menos 10 caracteres.');
      return;
    }

    setEnviando(true);
    try {
      await citasApi.crear({
        terapiaId: Number(terapiaId),
        medicoId: Number(medicoId),
        fecha,
        hora,
        sintomas: sintomas.trim(),
      });
      setMensaje('Cita agendada correctamente.');
      setHora('');
      setSintomas('');
    } catch (err: any) {
      setError(err.message || 'No se pudo agendar la cita.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Agendar nueva cita</h1>

      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {mensaje && (
        <div id="cita-mensaje" className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          {mensaje}
        </div>
      )}

      <form onSubmit={manejarSubmit} className="space-y-4">
        <div>
          <label htmlFor="cita-terapia" className="block text-sm font-medium text-slate-700 mb-1">
            Terapia
          </label>
          <select
            id="cita-terapia"
            value={terapiaId}
            onChange={(e) => {
              setTerapiaId(e.target.value);
              setMedicoId('');
              setHora('');
            }}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Selecciona una terapia</option>
            {terapias.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre} ({t.especialidad}) — ${t.precio.toFixed(2)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cita-medico" className="block text-sm font-medium text-slate-700 mb-1">
            Médico
          </label>
          <select
            id="cita-medico"
            value={medicoId}
            onChange={(e) => {
              setMedicoId(e.target.value);
              setHora('');
            }}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Selecciona un médico</option>
            {medicosFiltrados.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombreCompleto} — {m.especialidad}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cita-fecha" className="block text-sm font-medium text-slate-700 mb-1">
              Fecha
            </label>
            <input
              id="cita-fecha"
              type="date"
              value={fecha}
              onChange={(e) => {
                setFecha(e.target.value);
                setHora('');
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label htmlFor="cita-hora" className="block text-sm font-medium text-slate-700 mb-1">
              Hora
            </label>
            <select
              id="cita-hora"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Selecciona un horario</option>
              {horarios
                .filter((h) => h.disponible)
                .map((h) => (
                  <option key={h.hora} value={h.hora}>
                    {h.hora}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="cita-sintomas" className="block text-sm font-medium text-slate-700 mb-1">
            Síntomas
          </label>
          <textarea
            id="cita-sintomas"
            rows={3}
            value={sintomas}
            onChange={(e) => setSintomas(e.target.value)}
            placeholder="Describe tus síntomas (mínimo 10 caracteres)"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors cursor-pointer"
        >
          {enviando ? 'Agendando...' : 'Agendar cita'}
        </button>
      </form>
    </div>
  );
};
