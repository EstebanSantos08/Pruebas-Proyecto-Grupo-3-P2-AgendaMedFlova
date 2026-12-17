import React, { useEffect, useState } from 'react';
import { terapiasApi } from '../../api/terapias.api';
import { Terapia } from '../../types/modelos';

export const TerapiasAdminPage: React.FC = () => {
  const [terapias, setTerapias] = useState<Terapia[]>([]);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [especialidad, setEspecialidad] = useState('Fisioterapia');
  const [duracion, setDuracion] = useState('45');
  const [precio, setPrecio] = useState('35');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = async () => {
    try {
      const lista = await terapiasApi.listar();
      setTerapias(lista);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const manejarCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!nombre.trim() || !descripcion.trim()) {
      setError('El nombre y la descripción de la terapia son obligatorios.');
      return;
    }

    try {
      await terapiasApi.crear({
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        especialidad,
        duracion: Number(duracion),
        precio: Number(precio),
      });
      setMensaje('Terapia registrada correctamente.');
      setNombre('');
      setDescripcion('');
      await cargar();
    } catch (err: any) {
      setError(err.message || 'Error al registrar terapia.');
    }
  };

  const manejarEliminar = async (id: number) => {
    setError('');
    try {
      await terapiasApi.eliminar(id);
      await cargar();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Gestión de Terapias</h1>

      <form onSubmit={manejarCrear} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Nueva terapia</h2>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {mensaje && (
          <div id="terapia-mensaje" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {mensaje}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="terapia-nombre" className="block text-sm font-medium text-slate-700 mb-1">
              Nombre de la terapia
            </label>
            <input
              id="terapia-nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="terapia-especialidad" className="block text-sm font-medium text-slate-700 mb-1">
              Especialidad
            </label>
            <select
              id="terapia-especialidad"
              value={especialidad}
              onChange={(e) => setEspecialidad(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            >
              <option value="Fisioterapia">Fisioterapia</option>
              <option value="Terapia Ocupacional">Terapia Ocupacional</option>
              <option value="Psicología">Psicología</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="terapia-descripcion" className="block text-sm font-medium text-slate-700 mb-1">
            Descripción
          </label>
          <input
            id="terapia-descripcion"
            type="text"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="terapia-duracion" className="block text-sm font-medium text-slate-700 mb-1">
              Duración (min)
            </label>
            <input
              id="terapia-duracion"
              type="number"
              value={duracion}
              onChange={(e) => setDuracion(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="terapia-precio" className="block text-sm font-medium text-slate-700 mb-1">
              Precio ($)
            </label>
            <input
              id="terapia-precio"
              type="number"
              step="0.01"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg cursor-pointer"
        >
          Agregar terapia
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {terapias.map((t) => (
          <div key={t.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-slate-900">{t.nombre}</p>
              <p className="text-sm text-slate-500">
                {t.especialidad} · {t.duracion} min · ${t.precio.toFixed(2)}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Eliminar ${t.nombre}`}
              onClick={() => manejarEliminar(t.id)}
              className="px-3 py-1.5 text-sm text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
