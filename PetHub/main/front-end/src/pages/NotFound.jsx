import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <main
    style={{
      minHeight: "60vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "16px",
      padding: "24px",
      textAlign: "center",
    }}
  >
    <h1 style={{ margin: 0 }}>Página não encontrada</h1>
    <p style={{ margin: 0, opacity: 0.75 }}>
      O endereço acessado não existe ou foi movido.
    </p>
    <Link to="/" style={{ fontWeight: 600 }}>
      Voltar para a página inicial
    </Link>
  </main>
);

export default NotFound;
