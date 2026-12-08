import { peticionApi } from './cliente';
import { EstadisticasAdmin, EstadisticasFinancieras } from '../types/modelos';

export const estadisticasApi = {
  admin() {
    return peticionApi<EstadisticasAdmin>('/estadisticas/admin');
  },

  finanzas(mes?: number, anio?: number) {
    const params = new URLSearchParams();
    if (mes) params.set('mes', String(mes));
    if (anio) params.set('anio', String(anio));
    const query = params.toString() ? `?${params.toString()}` : '';
    return peticionApi<EstadisticasFinancieras>(`/estadisticas/finanzas${query}`);
  },
};
