import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, DollarSign, Star, Stethoscope } from 'lucide-react';
import { terapiasApi } from '../../api/terapias.api';
import { medicosApi } from '../../api/medicos.api';
import { Medico, Terapia } from '../../types/modelos';
import { useAuth } from '../../context/AuthContext';

export const InicioPage: React.FC = () => {
  const { usuario } = useAuth();
  const [terapias, setTerapias] = useState<Terapia[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [especialidad, setEspecialidad] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const [listaTerapias, listaMedicos] = await Promise.all([
          terapiasApi.listar({ especialidad: especialidad || undefined }),
          medicosApi.listar(especialidad || undefined),
        ]);
        setTerapias(listaTerapias);
        setMedicos(listaMedicos);
      } catch (err) {
        console.error(err);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [especialidad]);

  const especialidades = ['Fisioterapia', 'Terapia Ocupacional', 'Psicología'];

  return (
    <div className="space-y-10">
      <section className="bg-gradient-to-r from-teal-700 to-emerald-600 text-white rounded-2xl p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Sistema de Citas Médicas Flova</h1>
          <p className="text-teal-50 max-w-xl">
            Consulta nuestras terapias disponibles, conoce a nuestros especialistas y agenda tu cita en línea de forma rápida y sencilla.
          </p>
        </div>
        <div className="flex gap-3">
          {usuario?.rol === 'paciente' ? (
            <Link
              to="/paciente/agendar"
              className="px-5 py-3 bg-white text-teal-800 font-semibold rounded-xl hover:bg-teal-50 transition-colors"
            >
              Agendar cita
            </Link>
          ) : !usuario ? (
            <Link
              to="/login"
              className="px-5 py-3 bg-white text-teal-800 font-semibold rounded-xl hover:bg-teal-50 transition-colors"
            >
              Iniciar sesión para agendar
            </Link>
          ) : null}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-600 mr-2">Filtrar por especialidad:</span>
        <button
          type="button"
          onClick={() => setEspecialidad('')}
          className={`px-3 py-1.5 rounded-full text-sm font-medium cursor-pointer ${
            especialidad === '' ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          Todas
        </button>
        {especialidades.map((esp) => (
          <button
            key={esp}
            type="button"
            onClick={() => setEspecialidad(esp)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium cursor-pointer ${
              especialidad === esp ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {esp}
          </button>
        ))}
      </div>

      {cargando ? (
        <p className="text-slate-500">Cargando catálogo...</p>
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Terapias disponibles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {terapias.map((terapia) => (
                <div key={terapia.id} className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-xs">
                  <div>
                    <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 mb-2">
                      {terapia.especialidad}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">{terapia.nombre}</h3>
                    <p className="text-sm text-slate-600 mb-4">{terapia.descripcion}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-sm text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {terapia.duracion} min
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-teal-700">
                      <DollarSign className="w-4 h-4" />
                      {terapia.precio.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Nuestros especialistas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {medicos.map((medico) => (
                <div key={medico.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-5 h-5 text-teal-600" />
                      <h3 className="font-semibold text-slate-900">{medico.nombreCompleto}</h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-600">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      {medico.calificacion}
                    </span>
                  </div>
                  <p className="text-sm text-teal-700 font-medium mb-1">{medico.especialidad}</p>
                  <p className="text-xs text-slate-500">Licencia: {medico.numeroLicencia}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
