import { peticionApi } from './cliente';
import { Cita, EstadoCita, HorarioDisponible } from '../types/modelos';

export interface CrearCitaPayload {
  medicoId: number;
  terapiaId: number;
  fecha: string;
  hora: string;
  sintomas: string;
  tieneExamenes?: boolean;
  examenes?: string[];
}

export const citasApi = {
  listar(filtros?: { estado?: string; fecha?: string }) {
    const params = new URLSearchParams();
    if (filtros?.estado) params.set('estado', filtros.estado);
    if (filtros?.fecha) params.set('fecha', filtros.fecha);
    const query = params.toString() ? `?${params.toString()}` : '';
    return peticionApi<Cita[]>(`/citas${query}`);
  },

  horariosDisponibles(medicoId: number, fecha: string) {
    return peticionApi<HorarioDisponible[]>(
      `/citas/horarios-disponibles?medicoId=${medicoId}&fecha=${encodeURIComponent(fecha)}`
    );
  },

  crear(datos: CrearCitaPayload) {
    return peticionApi<{ message: string; cita: Cita }>('/citas', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  actualizar(id: number, datos: { estado?: EstadoCita; notasMedico?: string }) {
    return peticionApi<{ message: string; cita: Cita }>(`/citas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  cancelar(id: number, motivo: string) {
    return peticionApi<{ message: string; cita: Cita }>(`/citas/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({ motivo }),
    });
  },
};
