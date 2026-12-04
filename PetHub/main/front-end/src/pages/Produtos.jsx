import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaShoppingCart, FaStar } from "react-icons/fa";
import "./BuscarAdestradores.css";

const Produtos = () => {
  const navigate = useNavigate();
  const [produtos, setProdutos] = useState([]);
  const [filtro, setFiltro] = useState("Todos");
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [carrinho, setCarrinho] = useState([]);
  const [notificacao, setNotificacao] = useState("");
  const tipoUsuario = localStorage.getItem("tipoUsuario");
  const token = localStorage.getItem("token");

  const categorias = [
    "Todos",
    "Rações",
    "Petiscos",
    "Brinquedos",
    "Higiene",
    "Acessórios",
    "Farmácia",
  ];

  useEffect(() => {
    const buscarProdutos = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_URL + "/api/produtos");
        const data = await response.json();
        setProdutos(data || []);
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
      } finally {
        setLoading(false);
      }
    };

    buscarProdutos();
  }, []);

  const adicionarAoCarrinho = async (produto) => {
    const token = localStorage.getItem("token");
    
    if (!token) {
      setNotificacao("Faça login para adicionar ao carrinho!");
      setTimeout(() => setNotificacao(""), 2000);
      return;
    }

    try {
      const response = await fetch(API_URL + "/api/carrinho/adicionar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          produtoId: produto._id,
          quantidade: 1,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCarrinho(data.carrinho.itens);
        setNotificacao(`${produto.nome} adicionado ao carrinho!`);
        setTimeout(() => setNotificacao(""), 2000);
      } else {
        const data = await response.json();
        setNotificacao(data.erro || "Erro ao adicionar ao carrinho");
        setTimeout(() => setNotificacao(""), 2000);
      }
    } catch (error) {
      console.error("Erro ao adicionar ao carrinho:", error);
      setNotificacao("Erro ao adicionar ao carrinho");
      setTimeout(() => setNotificacao(""), 2000);
    }
  };

  const produtosFiltrados = produtos.filter((p) => {
    const matchCategoria = filtro === "Todos" || p.categoria === filtro;
    const matchBusca =
      p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      p.descricao.toLowerCase().includes(busca.toLowerCase());
    return matchCategoria && matchBusca;
  });

  return (
    <section className="buscar-adestradores-container servicos-container">
      <h2>🛍️ Loja PetHub+</h2>

      <p style={{ textAlign: "center", marginBottom: 30, color: "#666" }}>
        Encontre tudo que seu pet precisa! Produtos de qualidade com melhor
        preço.
      </p>

      {/* Notificação */}
      {notificacao && (
        <div
          style={{
            backgroundColor: "#00cc66",
            color: "white",
            padding: "12px 20px",
            borderRadius: "8px",
            marginBottom: "20px",
            textAlign: "center",
            fontWeight: "600",
            animation: "slideDown 0.3s ease",
          }}
        >
          ✓ {notificacao}
        </div>
      )}

      {/* Busca */}
      <div style={{ marginBottom: 25 }}>
        <input
          type="text"
          placeholder="Buscar produto..."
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
      {produtosFiltrados.length > 0 && (
        <p
          style={{
            textAlign: "center",
            color: "#666",
            marginBottom: "20px",
            fontSize: "14px",
          }}
        >
          {produtosFiltrados.length} produto(s) encontrado(s)
        </p>
      )}

      {/* Grid de Produtos */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p>Carregando produtos...</p>
        </div>
      ) : produtosFiltrados.length > 0 ? (
        <div className="produtos-grid">
          {produtosFiltrados.map((p) => (
            <div 
              key={p._id} 
              className="card-produto"
              onClick={() => navigate(`/produtos/${p._id}`)}
              style={{ cursor: "pointer" }}
            >
              <div style={{ position: "relative" }}>
                <img
                  src={p.imagem}
                  alt={p.nome}
                  className="produto-img"
                  onError={(e) =>
                    (e.target.src =
                      "https://via.placeholder.com/480x320.png?text=Produto")
                  }
                />
                <div
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    backgroundColor: "#ff6b35",
                    color: "white",
                    padding: "5px 10px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "700",
                  }}
                >
                  {p.categoria}
                </div>
              </div>

              <div className="produto-body">
                <h3 className="produto-nome">{p.nome}</h3>
                <p className="produto-desc">{p.descricao}</p>

                {/* Avaliação */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    marginBottom: "10px",
                  }}
                >
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      size={12}
                      color={i < Math.floor(p.avaliacao) ? "#ffc107" : "#ddd"}
                    />
                  ))}
                  <span style={{ fontSize: "12px", color: "#666" }}>
                    {p.avaliacao}
                  </span>
                </div>

                {/* Estoque */}
                <p
                  style={{
                    fontSize: "12px",
                    color: p.estoque > 5 ? "#00cc66" : "#ff6b35",
                    fontWeight: "600",
                    marginBottom: "10px",
                  }}
                >
                  {p.estoque > 0 ? `✓ ${p.estoque} em estoque` : "❌ Fora de estoque"}
                </p>

                <div className="produto-meta">
                  <div className="preco-aval">
                    <strong className="preco">
                      R$ {p.preco.toFixed(2).replace(".", ",")}
                    </strong>
                  </div>
                  {tipoUsuario !== "parceiro" && (
                    token ? (
                      <button
                        onClick={() => adicionarAoCarrinho(p)}
                        className="btn-add"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "5px",
                          backgroundColor: p.estoque > 0 ? "#00cc66" : "#ccc",
                          cursor: p.estoque > 0 ? "pointer" : "not-allowed",
                          border: "none",
                          padding: "8px 15px",
                          borderRadius: "6px",
                          color: "white",
                          fontWeight: "600",
                          fontSize: "12px",
                          transition: "all 0.3s ease",
                        }}
                        disabled={p.estoque === 0}
                        title={
                          p.estoque > 0
                          ? "Adicionar ao carrinho"
                          : "Produto indisponível"
                        }
                      >
                        <FaShoppingCart size={14} />
                        Carrinho
                      </button>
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
                        🔒 Faça login para comprar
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
          <p>Nenhum produto encontrado com os filtros selecionados.</p>
        </div>
      )}

      {/* Carrinho Info */}
      {carrinho.length > 0 && (
        <div
          onClick={() => window.location.href = "/carrinho"}
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            backgroundColor: "#ff6b35",
            color: "white",
            padding: "15px 25px",
            borderRadius: "50px",
            fontWeight: "700",
            boxShadow: "0 4px 12px rgba(255, 107, 53, 0.3)",
            cursor: "pointer",
            zIndex: 999,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            transition: "all 0.3s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          <FaShoppingCart size={18} />
          {carrinho.length} item(ns)
        </div>
      )}
    </section>
  );
};

export default Produtos;