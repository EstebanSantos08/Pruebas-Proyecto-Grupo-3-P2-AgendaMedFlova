import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi, RegistroPayload } from '../api/auth.api';
import { eliminarToken, guardarToken, obtenerTokenGuardado } from '../api/cliente';
import { Usuario } from '../types/modelos';

interface AuthContextValue {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (cedula: string, password: string) => Promise<Usuario>;
  registrar: (datos: RegistroPayload) => Promise<void>;
  cerrarSesion: () => Promise<void>;
  recargarPerfil: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  const recargarPerfil = async () => {
    const token = obtenerTokenGuardado();
    if (!token) {
      setUsuario(null);
      setCargando(false);
      return;
    }

    try {
      const perfil = await authApi.perfil();
      setUsuario(perfil);
    } catch {
      eliminarToken();
      setUsuario(null);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    recargarPerfil();
  }, []);

  const iniciarSesion = async (cedula: string, password: string): Promise<Usuario> => {
    const respuesta = await authApi.login(cedula, password);
    guardarToken(respuesta.token);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  };

  const registrar = async (datos: RegistroPayload): Promise<void> => {
    await authApi.registro(datos);
  };

  const cerrarSesion = async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch {
      // Ignorar si el token ya expiró
    } finally {
      eliminarToken();
      setUsuario(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ usuario, cargando, iniciarSesion, registrar, cerrarSesion, recargarPerfil }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
};
