import React from "react";
import { Navigate } from "react-router-dom";

const RotaPrivada = ({ children, tipoPermitido }) => {
  // Guarda de UI. A autorização real é feita pelo back-end em cada rota protegida.
  const usuarioLogado = localStorage.getItem("usuarioLogado") === "true";
  const token = localStorage.getItem("token");
  const tipoUsuario = localStorage.getItem("tipoUsuario");

  if (!usuarioLogado || !token) {
    return <Navigate to="/acesso-negado" />;
  }

  if (tipoPermitido && tipoUsuario !== tipoPermitido) {
    return <Navigate to="/acesso-negado" />;
  }

  return children;
};

export default RotaPrivada;
