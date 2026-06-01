import React from "react";
import { Navigate } from "react-router-dom";

interface AdminPrivateRouteProps {
  children: React.ReactNode;
}

/**
 * Componente de rota privada para administradores.
 * Bloqueia o acesso a sub-rotas caso o 'adminToken' não esteja presente no localStorage.
 */
const AdminPrivateRoute = ({ children }: AdminPrivateRouteProps) => {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};

export default AdminPrivateRoute;
