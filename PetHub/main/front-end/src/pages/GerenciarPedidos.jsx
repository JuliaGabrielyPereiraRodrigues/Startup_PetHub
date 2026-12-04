import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { FaBoxOpen, FaClock, FaCheck, FaTruck, FaTimes, FaUser } from "react-icons/fa";
import "./GerenciarPedidos.css";

const GerenciarPedidos = () => {
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("todos");
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [novoStatus, setNovoStatus] = useState("");
  const [codigoRastreio, setCodigoRastreio] = useState("");

  useEffect(() => {
    carregarPedidos();
  }, []);

  const carregarPedidos = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/pedidos/parceiro/todos", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setPedidos(data);
      } else {
        alert("Erro ao carregar pedidos");
      }
    } catch (error) {
      console.error("Erro:", error);
      alert("Erro ao conectar com servidor");
    } finally {
      setCarregando(false);
    }
  };

  const atualizarStatus = async () => {
    if (!novoStatus) {
      alert("Selecione um status");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const body = { status: novoStatus };
      
      if (codigoRastreio) {
        body.rastreio = {
          codigo: codigoRastreio,
          url: `https://rastreamento.correios.com.br/${codigoRastreio}`
        };
      }

      const response = await fetch(
        `${API_URL}/api/pedidos/${pedidoSelecionado._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );

      if (response.ok) {
        alert("Status atualizado com sucesso!");
        setModalAberto(false);
        setPedidoSelecionado(null);
        setNovoStatus("");
        setCodigoRastreio("");
        carregarPedidos();
      } else {
        const data = await response.json();
        alert(data.erro || "Erro ao atualizar status");
      }
    } catch (error) {
      console.error("Erro:", error);
      alert("Erro ao atualizar status");
    }
  };

  const abrirModal = (pedido) => {
    setPedidoSelecionado(pedido);
    setNovoStatus(pedido.status);
    setCodigoRastreio(pedido.rastreio?.codigo || "");
    setModalAberto(true);
  };

  const pedidosFiltrados = pedidos.filter((p) => {
    if (filtro === "todos") return true;
    return p.status === filtro;
  });

  const getStatusInfo = (status) => {
    const info = {
      pendente: { label: "Pendente", color: "#f39c12", icon: <FaClock /> },
      confirmado: { label: "Confirmado", color: "#3498db", icon: <FaCheck /> },
      preparando: { label: "Preparando", color: "#9b59b6", icon: <FaBoxOpen /> },
      enviado: { label: "Enviado", color: "#16a085", icon: <FaTruck /> },
      entregue: { label: "Entregue", color: "#27ae60", icon: <FaCheck /> },
      cancelado: { label: "Cancelado", color: "#e74c3c", icon: <FaTimes /> },
    };
    return info[status] || info.pendente;
  };

  if (carregando) {
    return <div className="loading">Carregando pedidos...</div>;
  }

  return (
    <div className="gerenciar-pedidos-container">
      <div className="page-header">
        <h1>
          <FaBoxOpen /> Gerenciar Pedidos
        </h1>
        <p>Gerencie os pedidos dos seus produtos</p>
      </div>

      {/* Filtros */}
      <div className="filtros-pedidos">
        <button
          className={filtro === "todos" ? "ativo" : ""}
          onClick={() => setFiltro("todos")}
        >
          Todos ({pedidos.length})
        </button>
        <button
          className={filtro === "pendente" ? "ativo" : ""}
          onClick={() => setFiltro("pendente")}
        >
          Pendentes ({pedidos.filter((p) => p.status === "pendente").length})
        </button>
        <button
          className={filtro === "confirmado" ? "ativo" : ""}
          onClick={() => setFiltro("confirmado")}
        >
          Confirmados
        </button>
        <button
          className={filtro === "enviado" ? "ativo" : ""}
          onClick={() => setFiltro("enviado")}
        >
          Enviados
        </button>
        <button
          className={filtro === "entregue" ? "ativo" : ""}
          onClick={() => setFiltro("entregue")}
        >
          Entregues
        </button>
      </div>

      {/* Lista de Pedidos */}
      {pedidosFiltrados.length === 0 ? (
        <div className="sem-pedidos">
          <FaBoxOpen size={60} />
          <p>Nenhum pedido encontrado</p>
        </div>
      ) : (
        <div className="pedidos-lista">
          {pedidosFiltrados.map((pedido) => {
            const statusInfo = getStatusInfo(pedido.status);
            return (
              <div key={pedido._id} className="pedido-card">
                <div className="pedido-header">
                  <div>
                    <h3>Pedido #{pedido._id.substring(0, 8)}</h3>
                    <p className="pedido-data">
                      {new Date(pedido.criadoEm).toLocaleDateString("pt-BR")} às{" "}
                      {new Date(pedido.criadoEm).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: statusInfo.color }}
                  >
                    {statusInfo.icon} {statusInfo.label}
                  </span>
                </div>

                <div className="pedido-cliente">
                  <FaUser />
                  <div>
                    <strong>{pedido.usuario.nome}</strong>
                    <p>{pedido.usuario.email}</p>
                  </div>
                </div>

                <div className="pedido-itens">
                  <h4>Itens do Pedido:</h4>
                  {pedido.itens.map((item, idx) => (
                    <div key={idx} className="item-linha">
                      <span>{item.produto?.nome || "Produto"}</span>
                      <span>
                        {item.quantidade}x - R${" "}
                        {(item.preco * item.quantidade).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pedido-footer">
                  <div className="pedido-total">
                    <strong>Total:</strong> R$ {pedido.total.toFixed(2)}
                  </div>
                  <button
                    className="btn-gerenciar"
                    onClick={() => abrirModal(pedido)}
                  >
                    Gerenciar Status
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Atualização de Status */}
      {modalAberto && pedidoSelecionado && (
        <>
          <div
            className="modal-overlay"
            onClick={() => setModalAberto(false)}
          />
          <div className="modal-status">
            <h2>Atualizar Status do Pedido</h2>
            <p>Pedido #{pedidoSelecionado._id.substring(0, 8)}</p>

            <div className="form-group">
              <label>Novo Status:</label>
              <select
                value={novoStatus}
                onChange={(e) => setNovoStatus(e.target.value)}
              >
                <option value="pendente">Pendente</option>
                <option value="confirmado">Confirmado</option>
                <option value="preparando">Preparando</option>
                <option value="enviado">Enviado</option>
                <option value="entregue">Entregue</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>

            {(novoStatus === "enviado" || novoStatus === "entregue") && (
              <div className="form-group">
                <label>Código de Rastreio (Opcional):</label>
                <input
                  type="text"
                  value={codigoRastreio}
                  onChange={(e) => setCodigoRastreio(e.target.value)}
                  placeholder="Ex: BR123456789BR"
                />
              </div>
            )}

            <div className="modal-acoes">
              <button className="btn-cancelar" onClick={() => setModalAberto(false)}>
                Cancelar
              </button>
              <button className="btn-confirmar" onClick={atualizarStatus}>
                Confirmar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default GerenciarPedidos;
