import { peticionApi } from './cliente';
import { Medico } from '../types/modelos';

export const medicosApi = {
  listar(especialidad?: string) {
    const query = especialidad ? `?especialidad=${encodeURIComponent(especialidad)}` : '';
    return peticionApi<Medico[]>(`/medicos${query}`);
  },

  obtenerPorId(id: number) {
    return peticionApi<Medico>(`/medicos/${id}`);
  },
};
