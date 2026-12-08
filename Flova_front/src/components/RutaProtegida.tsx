import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RolUsuario } from '../types/modelos';

interface RutaProtegidaProps {
  rolesPermitidos?: RolUsuario[];
  children: React.ReactElement;
}

export const RutaProtegida: React.FC<RutaProtegidaProps> = ({ rolesPermitidos, children }) => {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Cargando sesión...
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && usuario.rol !== 'admin' && !rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to="/" replace />;
  }

  return children;
};
