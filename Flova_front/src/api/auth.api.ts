import { peticionApi } from './cliente';
import { Usuario } from '../types/modelos';

export interface RegistroPayload {
  cedula: string;
  nombreCompleto: string;
  email?: string;
  telefono?: string;
  tipoSeguro: string;
  password: string;
}

export const authApi = {
  login(cedula: string, password: string) {
    return peticionApi<{ message: string; token: string; usuario: Usuario }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ cedula, password }),
    });
  },

  registro(datos: RegistroPayload) {
    return peticionApi<{ message: string; usuario: Usuario }>('/auth/registro', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  perfil() {
    return peticionApi<Usuario>('/auth/perfil');
  },

  logout() {
    return peticionApi<{ message: string }>('/auth/logout', { method: 'POST' });
  },
};
