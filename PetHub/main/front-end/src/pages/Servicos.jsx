import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./BuscarAdestradores.css";

const Servicos = () => {
  const [servicos, setServicos] = useState([]);
  const [filtro, setFiltro] = useState("Todos");
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const tipoUsuario = localStorage.getItem("tipoUsuario");
  const token = localStorage.getItem("token");

  const categorias = [
    "Todos",
    "Adestramento",
    "Higiene",
    "Passeio",
    "Hospedagem",
    "Daycare",
    "Veterinário",
  ];

  useEffect(() => {
    const buscarServicos = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_URL + "/api/servicos");
        const data = await response.json();
        setServicos(data || []);
      } catch (error) {
        console.error("Erro ao buscar serviços:", error);
      } finally {
        setLoading(false);
      }
    };

    buscarServicos();
  }, []);

  const servicosFiltrados = servicos.filter((s) => {
    const matchCategoria = filtro === "Todos" || s.categoria === filtro;
    const matchBusca =
      s.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      s.descricao.toLowerCase().includes(busca.toLowerCase());
    return matchCategoria && matchBusca;
  });

  return (
    <section className="buscar-adestradores-container servicos-container">
      <h2>🐾 Serviços para seu Pet</h2>

      <p style={{ textAlign: "center", marginBottom: 30, color: "#666" }}>
        Encontre serviços profissionais próximos de você. Clique em "Agendar"
        para prosseguir.
      </p>

      {/* Busca */}
      <div style={{ marginBottom: 25 }}>
        <input
          type="text"
          placeholder="🔍 Buscar serviço..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{
            width: "100%",
            maxWidth: "500px",
            padding: "12px 15px",
            borderRadius: "8px",
            border: "2px solid #ff6b35",
            fontSize: "14px",
            marginBottom: "20px",
            display: "block",
            margin: "0 auto 20px auto",
          }}
        />
      </div>

      {/* Filtros de Categoria */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          justifyContent: "center",
          marginBottom: "30px",
        }}
      >
        {categorias.map((cat) => (
          <button
            key={cat}
            onClick={() => setFiltro(cat)}
            style={{
              padding: "10px 20px",
              border: "none",
              borderRadius: "20px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600",
              backgroundColor: filtro === cat ? "#ff6b35" : "#f0f0f0",
              color: filtro === cat ? "white" : "#333",
              transition: "all 0.3s ease",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Resultado da busca */}
      {servicosFiltrados.length > 0 && (
        <p
          style={{
            textAlign: "center",
            color: "#666",
            marginBottom: "20px",
            fontSize: "14px",
          }}
        >
          {servicosFiltrados.length} serviço(s) encontrado(s)
        </p>
      )}

      {/* Grid de Serviços */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p>Carregando serviços...</p>
        </div>
      ) : servicosFiltrados.length > 0 ? (
        <div className="produtos-grid">
          {servicosFiltrados.map((s) => (
            <div key={s._id} className="card-produto">
              <img
                src={s.imagem}
                alt={s.titulo}
                className="produto-img"
                onError={(e) =>
                  (e.target.src =
                    "https://via.placeholder.com/480x320.png?text=Servico")
                }
              />
              <div className="produto-body">
                <h3 className="produto-nome">{s.titulo}</h3>
                <p className="produto-desc">{s.descricao}</p>
                <div style={{ marginTop: "10px", marginBottom: "10px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      backgroundColor: "#00cc66",
                      color: "white",
                      padding: "4px 12px",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    {s.categoria}
                  </span>
                </div>
                <div className="produto-meta">
                  <div className="preco-aval">
                    <strong className="preco">
                      R$ {s.preco.toFixed(2).replace(".", ",")}
                    </strong>
                    <span className="duracao">
                      ⏱️ {Math.floor(s.duracao / 60)}h
                    </span>
                  </div>
                  {tipoUsuario !== "parceiro" && (
                    token ? (
                      <Link
                        to={`/agendamento-servico/${s._id}`}
                        className="btn-add"
                        style={{ textDecoration: "none" }}
                      >
                        Agendar
                      </Link>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "8px",
                          backgroundColor: "#ff6b35",
                          padding: "10px 20px",
                          borderRadius: "8px",
                          color: "white",
                          fontWeight: "600",
                          fontSize: "13px",
                          marginTop: "5px",
                        }}
                      >
                        🔒 Faça login para agendar
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            color: "#999",
          }}
        >
          <p>Nenhum serviço encontrado com os filtros selecionados.</p>
        </div>
      )}
    </section>
  );
};

export default Servicos;
