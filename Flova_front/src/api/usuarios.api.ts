import { peticionApi } from './cliente';
import { Usuario } from '../types/modelos';

export const usuariosApi = {
  listar(rol?: string) {
    const query = rol ? `?rol=${encodeURIComponent(rol)}` : '';
    return peticionApi<Usuario[]>(`/usuarios${query}`);
  },

  actualizar(
    id: number,
    datos: {
      nombreCompleto?: string;
      email?: string;
      telefono?: string;
      tipoSeguro?: string;
      rol?: string;
      password?: string;
    }
  ) {
    return peticionApi<{ message: string; usuario: Usuario }>(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  eliminar(id: number) {
    return peticionApi<{ message: string }>(`/usuarios/${id}`, {
      method: 'DELETE',
    });
  },
};
