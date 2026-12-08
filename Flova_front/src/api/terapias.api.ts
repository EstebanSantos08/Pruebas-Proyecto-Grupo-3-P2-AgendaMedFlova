import { peticionApi } from './cliente';
import { Terapia } from '../types/modelos';

export interface TerapiaPayload {
  nombre: string;
  descripcion: string;
  especialidad: string;
  duracion: number;
  precio: number;
  imagen?: string;
  activa?: boolean;
}

export const terapiasApi = {
  listar(filtros?: { especialidad?: string; activa?: boolean }) {
    const params = new URLSearchParams();
    if (filtros?.especialidad) params.set('especialidad', filtros.especialidad);
    if (filtros?.activa !== undefined) params.set('activa', String(filtros.activa));
    const query = params.toString() ? `?${params.toString()}` : '';
    return peticionApi<Terapia[]>(`/terapias${query}`);
  },

  crear(datos: TerapiaPayload) {
    return peticionApi<{ message: string; terapia: Terapia }>('/terapias', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  actualizar(id: number, datos: Partial<TerapiaPayload>) {
    return peticionApi<{ message: string; terapia: Terapia }>(`/terapias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  eliminar(id: number) {
    return peticionApi<{ message: string }>(`/terapias/${id}`, {
      method: 'DELETE',
    });
  },
};
