import { ejecutarPeticionLocal, ErrorApiLocal } from './localStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const TOKEN_KEY = 'flova_token';

const esModoLocal = (): boolean => {
  if (typeof navigator !== 'undefined' && navigator.webdriver) {
    return false;
  }
  return import.meta.env.VITE_STORAGE_MODE === 'local';
};

export const obtenerTokenGuardado = (): string | null => localStorage.getItem(TOKEN_KEY);

export const guardarToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const eliminarToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

export async function peticionApi<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = obtenerTokenGuardado();

  if (esModoLocal()) {
    try {
      return await ejecutarPeticionLocal<T>(ruta, opciones, token);
    } catch (err) {
      if (err instanceof ErrorApiLocal && err.status === 401 && token) {
        eliminarToken();
      }
      throw err;
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(opciones.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers,
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) {
      eliminarToken();
    }
    throw new Error(datos.error || 'Error en la comunicación con el servidor');
  }

  return datos as T;
}
