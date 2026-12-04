import { API_URL } from "../services/api";
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FaShoppingCart,
  FaTrash,
  FaPlus,
  FaMinus,
  FaArrowLeft,
  FaCheckCircle,
} from "react-icons/fa";
import "./Carrinho.css";

const Carrinho = () => {
  const navigate = useNavigate();
  const [carrinho, setCarrinho] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [processando, setProcessando] = useState(false);
  const [cupomCodigo, setCupomCodigo] = useState("");
  const [cupomAplicado, setCupomAplicado] = useState(null);
  const [validandoCupom, setValidandoCupom] = useState(false);

  const carregarCarrinho = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(API_URL + "/api/carrinho", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setCarrinho(data);
      } else {
        setErro("Erro ao carregar carrinho");
      }
    } catch (error) {
      setErro("Erro ao conectar com o servidor");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  }, [navigate]);

  useEffect(() => {
    carregarCarrinho();
  }, [carregarCarrinho]);

  const atualizarQuantidade = async (itemId, novaQuantidade) => {
    if (novaQuantidade < 1) return;

    setProcessando(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/api/carrinho/atualizar/${itemId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ quantidade: novaQuantidade }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCarrinho(data.carrinho);
      } else {
        const data = await response.json();
        alert(data.erro || "Erro ao atualizar quantidade");
      }
    } catch (error) {
      alert("Erro ao atualizar item");
      console.error(error);
    } finally {
      setProcessando(false);
    }
  };

  const removerItem = async (itemId) => {
    if (!confirm("Deseja remover este item do carrinho?")) return;

    setProcessando(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/api/carrinho/remover/${itemId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCarrinho(data.carrinho);
      } else {
        alert("Erro ao remover item");
      }
    } catch (error) {
      alert("Erro ao remover item");
      console.error(error);
    } finally {
      setProcessando(false);
    }
  };

  const limparCarrinho = async () => {
    if (!confirm("Deseja esvaziar todo o carrinho?")) return;

    setProcessando(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/carrinho/limpar", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setCarrinho(data.carrinho);
      } else {
        alert("Erro ao limpar carrinho");
      }
    } catch (error) {
      alert("Erro ao limpar carrinho");
      console.error(error);
    } finally {
      setProcessando(false);
    }
  };

  const finalizarCompra = async () => {
    if (!carrinho || totalItens === 0) {
      alert("Carrinho está vazio!");
      return;
    }

    if (!confirm("Confirma a finalização do pedido?")) return;

    setProcessando(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/pedidos/criar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          endereco: "A combinar",
          metodoPagamento: "pix",
          cupomCodigo: cupomAplicado?.codigo,
          observacoes: "",
        }),
      });

      if (response.ok) {
        alert("🎉 Pedido realizado com sucesso!");
        // Limpar carrinho após finalização
        await carregarCarrinho();
        navigate("/meus-agendamentos");
      } else {
        const data = await response.json();
        alert(data.erro || "Erro ao finalizar compra");
      }
    } catch (error) {
      alert("Erro ao finalizar compra. Tente novamente.");
      console.error(error);
    } finally {
      setProcessando(false);
    }
  };

  const validarCupom = async () => {
    if (!cupomCodigo.trim()) {
      alert("Digite um código de cupom");
      return;
    }

    setValidandoCupom(true);
    setErro("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/cupons/validar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          codigo: cupomCodigo,
          valorCarrinho: valorTotal,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCupomAplicado({
          codigo: data.cupom.codigo,
          descricao: data.cupom.descricao,
          tipo: data.cupom.tipo,
          valor: data.cupom.valor,
          desconto: data.cupom.desconto
        });
        alert(`✅ ${data.mensagem}\nDesconto: R$ ${data.cupom.desconto.toFixed(2).replace(".", ",")}`);
      } else {
        const data = await response.json();
        alert(`❌ ${data.erro}`);
        setCupomAplicado(null);
      }
    } catch (error) {
      alert("Erro ao validar cupom");
      console.error(error);
      setCupomAplicado(null);
    } finally {
      setValidandoCupom(false);
    }
  };

  const removerCupom = () => {
    setCupomCodigo("");
    setCupomAplicado(null);
  };

  if (carregando) {
    return (
      <div className="loading-container">
        <p>Carregando carrinho...</p>
      </div>
    );
  }

  const totalItens = carrinho?.itens?.length || 0;
  const valorTotal = carrinho?.total || 0;
  const desconto = cupomAplicado?.desconto || 0;
  const frete = valorTotal >= 100 ? 0 : 15;
  const total = valorTotal - desconto + frete;

  return (
    <div className="carrinho-container">
      <div className="carrinho-header">
        <button onClick={() => navigate("/produtos")} className="btn-voltar">
          <FaArrowLeft /> Continuar Comprando
        </button>
        <h1>
          <FaShoppingCart /> Meu Carrinho
        </h1>
        <p>
          {totalItens === 0
            ? "Seu carrinho está vazio"
            : `${totalItens} ${totalItens === 1 ? "item" : "itens"} no carrinho`}
        </p>
      </div>

      {erro && (
        <div className="alerta alerta-erro">❌ {erro}</div>
      )}

      {totalItens === 0 ? (
        <div className="carrinho-vazio">
          <FaShoppingCart size={80} />
          <h2>Seu carrinho está vazio</h2>
          <p>Adicione produtos para continuar comprando!</p>
          <Link to="/produtos" className="btn-comprar">
            Ver Produtos
          </Link>
        </div>
      ) : (
        <div className="carrinho-conteudo">
          <div className="carrinho-itens">
            {carrinho.itens.map((item) => (
              <div key={item._id} className="carrinho-item">
                <img
                  src={item.produto?.imagem || "https://via.placeholder.com/100"}
                  alt={item.produto?.nome}
                  className="item-imagem"
                  onError={(e) =>
                    (e.target.src = "https://via.placeholder.com/100")
                  }
                />

                <div className="item-info">
                  <h3>{item.produto?.nome}</h3>
                  <p className="item-categoria">{item.produto?.categoria}</p>
                  <p className="item-preco-unitario">
                    R$ {item.preco.toFixed(2).replace(".", ",")} / unidade
                  </p>
                </div>

                <div className="item-quantidade">
                  <button
                    onClick={() =>
                      atualizarQuantidade(item._id, item.quantidade - 1)
                    }
                    disabled={processando || item.quantidade === 1}
                    className="btn-quantidade"
                  >
                    <FaMinus size={12} />
                  </button>
                  <span>{item.quantidade}</span>
                  <button
                    onClick={() =>
                      atualizarQuantidade(item._id, item.quantidade + 1)
                    }
                    disabled={
                      processando ||
                      item.quantidade >= item.produto?.estoque
                    }
                    className="btn-quantidade"
                  >
                    <FaPlus size={12} />
                  </button>
                </div>

                <div className="item-total">
                  <p className="item-preco-total">
                    R$ {(item.preco * item.quantidade).toFixed(2).replace(".", ",")}
                  </p>
                </div>

                <button
                  onClick={() => removerItem(item._id)}
                  disabled={processando}
                  className="btn-remover"
                  title="Remover item"
                >
                  <FaTrash />
                </button>
              </div>
            ))}

            <div className="carrinho-acoes">
              <button
                onClick={limparCarrinho}
                disabled={processando}
                className="btn-limpar"
              >
                <FaTrash /> Esvaziar Carrinho
              </button>
            </div>
          </div>

          <div className="carrinho-resumo">
            <h2>Resumo do Pedido</h2>

            <div className="resumo-linha">
              <span>Subtotal ({totalItens} itens)</span>
              <span>R$ {valorTotal.toFixed(2).replace(".", ",")}</span>
            </div>

            {/* Campo de Cupom */}
            <div className="cupom-section">
              <div className="cupom-input-group">
                <input
                  type="text"
                  placeholder="Código do cupom"
                  value={cupomCodigo}
                  onChange={(e) => setCupomCodigo(e.target.value.toUpperCase())}
                  disabled={cupomAplicado !== null}
                  className="cupom-input"
                />
                {cupomAplicado ? (
                  <button
                    onClick={removerCupom}
                    className="btn-remover-cupom"
                  >
                    ✕
                  </button>
                ) : (
                  <button
                    onClick={validarCupom}
                    disabled={validandoCupom || !cupomCodigo.trim()}
                    className="btn-aplicar-cupom"
                  >
                    {validandoCupom ? "..." : "Aplicar"}
                  </button>
                )}
              </div>
              {cupomAplicado && (
                <div className="cupom-aplicado">
                  ✓ {cupomAplicado.descricao}
                </div>
              )}
            </div>

            {desconto > 0 && (
              <div className="resumo-linha desconto-linha">
                <span>Desconto</span>
                <span className="valor-desconto">
                  - R$ {desconto.toFixed(2).replace(".", ",")}
                </span>
              </div>
            )}

            <div className="resumo-linha">
              <span>Frete</span>
              {frete === 0 ? (
                <span className="frete-gratis">GRÁTIS</span>
              ) : (
                <span>R$ {frete.toFixed(2).replace(".", ",")}</span>
              )}
            </div>

            <div className="resumo-total">
              <span>Total</span>
              <span>R$ {total.toFixed(2).replace(".", ",")}</span>
            </div>

            <button
              onClick={finalizarCompra}
              disabled={processando}
              className="btn-finalizar"
            >
              <FaCheckCircle /> Finalizar Compra
            </button>

            <div className="resumo-seguranca">
              <p>🔒 Compra 100% segura</p>
              <p>📦 Entrega garantida</p>
              <p>↩️ 7 dias para devolução</p>
              <p>💰 Frete grátis acima de R$ 100</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Carrinho;