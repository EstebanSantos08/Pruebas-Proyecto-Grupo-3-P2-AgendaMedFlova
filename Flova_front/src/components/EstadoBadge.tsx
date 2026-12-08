import React from 'react';
import { EstadoCita } from '../types/modelos';

const ESTILOS_ESTADO: Record<EstadoCita, string> = {
  pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
  confirmada: 'bg-sky-100 text-sky-800 border-sky-200',
  completada: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelada: 'bg-rose-100 text-rose-800 border-rose-200',
};

export const EstadoBadge: React.FC<{ estado: EstadoCita }> = ({ estado }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${ESTILOS_ESTADO[estado]}`}
  >
    {estado}
  </span>
);
