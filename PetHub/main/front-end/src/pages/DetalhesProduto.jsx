import { API_URL } from "../services/api";
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaStar, FaShoppingCart, FaArrowLeft } from "react-icons/fa";
import "./DetalhesProduto.css";

const DetalhesProduto = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produto, setProduto] = useState(null);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [minhaAvaliacao, setMinhaAvaliacao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState("");
  const [, setPodeAvaliar] = useState(false);

  const token = localStorage.getItem("token");
  const tipoUsuario = localStorage.getItem("tipoUsuario");

  const carregarDados = useCallback(async () => {
    try {
      // Buscar produto
      const resProduto = await fetch(`${API_URL}/api/produtos/${id}`);
      if (resProduto.ok) {
        const dataProduto = await resProduto.json();
        setProduto(dataProduto);
      }

      // Buscar avaliações
      const resAvaliacoes = await fetch(`${API_URL}/api/avaliacoes-produtos/${id}`);
      if (resAvaliacoes.ok) {
        const dataAvaliacoes = await resAvaliacoes.json();
        setAvaliacoes(dataAvaliacoes);
      }

      // Se for cliente, verificar se já avaliou
      if (token && tipoUsuario === "cliente") {
        const resMinhaAvaliacao = await fetch(
          `${API_URL}/api/avaliacoes-produtos/minha/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (resMinhaAvaliacao.ok) {
          const dataMinhaAvaliacao = await resMinhaAvaliacao.json();
          if (dataMinhaAvaliacao) {
            setMinhaAvaliacao(dataMinhaAvaliacao);
            setNota(dataMinhaAvaliacao.nota);
            setComentario(dataMinhaAvaliacao.comentario);
            setPodeAvaliar(true);
          }
        }
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setCarregando(false);
    }
  }, [id, token, tipoUsuario]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const adicionarAoCarrinho = async () => {
    if (!token) {
      alert("Faça login para adicionar ao carrinho");
      navigate("/login");
      return;
    }

    if (tipoUsuario !== "cliente") {
      alert("Apenas clientes podem comprar produtos");
      return;
    }

    try {
      const response = await fetch(API_URL + "/api/carrinho/adicionar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ produtoId: id, quantidade: 1 }),
      });

      if (response.ok) {
        alert("✅ Produto adicionado ao carrinho!");
      } else {
        const data = await response.json();
        alert(data.erro || "Erro ao adicionar ao carrinho");
      }
    } catch {
      alert("Erro ao adicionar ao carrinho");
    }
  };

  const salvarAvaliacao = async (e) => {
    e.preventDefault();

    if (!token) {
      alert("Faça login para avaliar");
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(API_URL + "/api/avaliacoes-produtos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          produtoId: id,
          nota,
          comentario,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Avaliação salva com sucesso!");
        setModalAberto(false);
        carregarDados(); // Recarregar para atualizar média
      } else {
        alert(data.erro || "Erro ao salvar avaliação");
        if (data.erro.includes("comprado")) {
          setPodeAvaliar(false);
        }
      }
    } catch {
      alert("Erro ao salvar avaliação");
    }
  };

  if (carregando) {
    return <div className="loading-container">Carregando...</div>;
  }

  if (!produto) {
    return <div className="loading-container">Produto não encontrado</div>;
  }

  return (
    <div className="detalhes-produto-container">
      <button className="btn-voltar" onClick={() => navigate(-1)}>
        <FaArrowLeft /> Voltar
      </button>

      <div className="produto-detalhes">
        <div className="produto-imagem-grande">
          {produto.imagem ? (
            <img src={`${API_URL}${produto.imagem}`} alt={produto.nome} />
          ) : (
            <div className="sem-imagem-grande">Sem imagem</div>
          )}
        </div>

        <div className="produto-info">
          <h1>{produto.nome}</h1>
          <div className="produto-categoria">{produto.categoria}</div>
          
          <div className="produto-avaliacao-geral">
            {[1, 2, 3, 4, 5].map((i) => (
              <FaStar
                key={i}
                color={i <= Math.floor(produto.avaliacao) ? "#ffc107" : "#ddd"}
                size={24}
              />
            ))}
            <span className="nota-numero">{produto.avaliacao.toFixed(1)}</span>
            <span className="total-avaliacoes">({avaliacoes.length} avaliações)</span>
          </div>

          <div className="produto-preco-grande">
            R$ {produto.preco.toFixed(2)}
          </div>

          <div className="produto-estoque">
            {produto.estoque > 0 ? (
              <span className="em-estoque">✓ {produto.estoque} em estoque</span>
            ) : (
              <span className="sem-estoque">✗ Sem estoque</span>
            )}
          </div>

          <p className="produto-descricao-completa">{produto.descricao}</p>

          <div className="produto-acoes">
            <button
              className="btn-comprar"
              onClick={adicionarAoCarrinho}
              disabled={produto.estoque === 0}
            >
              <FaShoppingCart /> Adicionar ao Carrinho
            </button>

            {tipoUsuario === "cliente" && (
              <button
                className="btn-avaliar"
                onClick={() => setModalAberto(true)}
              >
                <FaStar /> {minhaAvaliacao ? "Editar Avaliação" : "Avaliar Produto"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Seção de Avaliações */}
      <div className="avaliacoes-secao">
        <h2>Avaliações dos Clientes</h2>
        
        {avaliacoes.length === 0 ? (
          <p className="sem-avaliacoes">Ainda não há avaliações para este produto.</p>
        ) : (
          <div className="lista-avaliacoes">
            {avaliacoes.map((av) => (
              <div key={av._id} className="avaliacao-card">
                <div className="avaliacao-header">
                  <div className="avaliacao-estrelas">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <FaStar
                        key={i}
                        color={i <= av.nota ? "#ffc107" : "#ddd"}
                        size={16}
                      />
                    ))}
                  </div>
                  <div className="avaliacao-autor">{av.cliente?.nome || "Cliente"}</div>
                  <div className="avaliacao-data">
                    {new Date(av.criadoEm).toLocaleDateString("pt-BR")}
                  </div>
                </div>
                {av.comentario && (
                  <p className="avaliacao-comentario">{av.comentario}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Avaliação */}
      {modalAberto && (
        <div className="modal-overlay" onClick={() => setModalAberto(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{minhaAvaliacao ? "Editar Avaliação" : "Avaliar Produto"}</h2>
            <form onSubmit={salvarAvaliacao}>
              <div className="form-group">
                <label>Nota:</label>
                <div className="estrelas-selecionaveis">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <FaStar
                      key={i}
                      size={32}
                      color={i <= nota ? "#ffc107" : "#ddd"}
                      onClick={() => setNota(i)}
                      style={{ cursor: "pointer" }}
                    />
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Comentário (opcional):</label>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="Conte sua experiência com o produto..."
                />
                <small>{comentario.length}/500 caracteres</small>
              </div>

              <div className="modal-acoes">
                <button type="button" onClick={() => setModalAberto(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-salvar">
                  Salvar Avaliação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetalhesProduto;
