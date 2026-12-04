import { API_URL } from "../services/api";
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaClock, FaDog, FaMapMarkerAlt, FaComments, FaStar } from "react-icons/fa";
import "./MeusAgendamentos.css";

const MeusAgendamentos = () => {
  const [agendamentos, setAgendamentos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [tab, setTab] = useState("agendamentos");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [modalAvaliacao, setModalAvaliacao] = useState(null); // {produtoId, produtoNome}
  const [notaAvaliacao, setNotaAvaliacao] = useState(5);
  const [comentarioAvaliacao, setComentarioAvaliacao] = useState("");

  const navigate = useNavigate();
  const tipoUsuario = localStorage.getItem("tipoUsuario");

  const buscarAgendamentos = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      let url = API_URL + "/api/agendamentos";

      if (filtroStatus) {
        url += `?status=${filtroStatus}`;
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Erro ao buscar agendamentos");

      const data = await response.json();
      console.log("Agendamentos recebidos:", data);
      console.log("Tipo usuário:", tipoUsuario);
      console.log("User ID:", localStorage.getItem("userId"));
      setAgendamentos(data);
    } catch (error) {
      console.error("Erro detalhado:", error);
      setErro("Erro ao carregar agendamentos");
    } finally {
      setCarregando(false);
    }
  }, [filtroStatus, tipoUsuario]);

  const buscarPedidos = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/pedidos", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Erro ao buscar pedidos");

      const data = await response.json();
      setPedidos(data);
    } catch (error) {
      console.error("Erro ao carregar pedidos:", error);
    }
  }, []);

  useEffect(() => {
    buscarAgendamentos();
    if (tipoUsuario === "cliente") {
      buscarPedidos();
    }
  }, [buscarAgendamentos, buscarPedidos, tipoUsuario]);

  const atualizarStatus = async (agendamentoId, novoStatus, relatorio = "") => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/api/agendamentos/${agendamentoId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: novoStatus,
            relatorio_adestrador: relatorio,
          }),
        },
      );

      if (!response.ok) throw new Error("Erro ao atualizar status");

      buscarAgendamentos(); // Recarregar lista
    } catch {
      setErro("Erro ao atualizar agendamento");
    }
  };

  const abrirChat = (agendamentoId, outroUsuarioId) => {
    navigate(`/chat?agendamento=${agendamentoId}&com=${outroUsuarioId}`);
  };

  const criarAvaliacao = (agendamentoId) => {
    const nota = prompt("Avalie o serviço de 1 a 5:");
    const comentario = prompt("Deixe um comentário (opcional):");

    if (nota >= 1 && nota <= 5) {
      enviarAvaliacao(agendamentoId, nota, comentario);
    }
  };

  const enviarAvaliacao = async (agendamentoId, nota, comentario) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/avaliacoes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          agendamento: agendamentoId,
          nota: parseInt(nota),
          comentario: comentario || "",
        }),
      });

      if (response.ok) {
        alert("Avaliação enviada com sucesso!");
        buscarAgendamentos();
      } else {
        const data = await response.json();
        alert(data.erro || "Erro ao enviar avaliação");
      }
    } catch {
      alert("Erro ao enviar avaliação");
    }
  };

  const abrirModalAvaliacaoProduto = (produtoId, produtoNome) => {
    setModalAvaliacao({ produtoId, produtoNome });
    setNotaAvaliacao(5);
    setComentarioAvaliacao("");
  };

  const fecharModalAvaliacao = () => {
    setModalAvaliacao(null);
    setNotaAvaliacao(5);
    setComentarioAvaliacao("");
  };

  const salvarAvaliacaoProduto = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/avaliacoes-produtos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          produtoId: modalAvaliacao.produtoId,
          nota: notaAvaliacao,
          comentario: comentarioAvaliacao,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Avaliação salva com sucesso!");
        fecharModalAvaliacao();
        buscarPedidos(); // Recarregar para atualizar status
      } else {
        alert(data.erro || "Erro ao salvar avaliação");
      }
    } catch {
      alert("Erro ao salvar avaliação");
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pendente: "#f39c12",
      confirmado: "#27ae60",
      em_andamento: "#3498db",
      concluido: "#2ecc71",
      cancelado: "#e74c3c",
      reagendado: "#9b59b6",
    };
    return colors[status] || "#95a5a6";
  };

  const getStatusLabel = (status) => {
    const labels = {
      pendente: "Pendente",
      confirmado: "Confirmado",
      em_andamento: "Em Andamento",
      concluido: "Concluído",
      cancelado: "Cancelado",
      reagendado: "Reagendado",
      preparando: "Preparando",
      enviado: "Enviado",
      entregue: "Entregue",
    };
    return labels[status] || status;
  };

  const agendamentosFiltrados = filtroStatus
    ? agendamentos.filter((a) => a.status === filtroStatus)
    : agendamentos;

  const pedidosFiltrados = filtroStatus
    ? pedidos.filter((p) => {
        // "concluido" é alias para "entregue" em pedidos
        if (filtroStatus === "concluido") {
          return p.status === "entregue";
        }
        return p.status === filtroStatus;
      })
    : pedidos;

  if (carregando)
    return <div className="loading">Carregando agendamentos...</div>;

  return (
    <div className="meus-agendamentos">
      <div className="header-agendamentos">
        <h2>Meus Agendamentos e Pedidos</h2>

        <div className="filtros">
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="filtro-status"
          >
            <option value="">Todos os status</option>
            <option value="pendente">Pendente</option>
            <option value="confirmado">Confirmado</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="preparando">Preparando</option>
            <option value="enviado">Enviado</option>
            <option value="entregue">Entregue</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      {erro && <div className="erro-message">{erro}</div>}

      {/* TABS */}
      {tipoUsuario === "cliente" && (
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px", borderBottom: "2px solid #eee" }}>
          <button
            onClick={() => setTab("agendamentos")}
            style={{
              padding: "12px 24px",
              border: "none",
              borderBottom: tab === "agendamentos" ? "3px solid #ff6b35" : "none",
              background: "none",
              cursor: "pointer",
              fontWeight: tab === "agendamentos" ? "700" : "400",
              color: tab === "agendamentos" ? "#ff6b35" : "#666",
            }}
          >
            Agendamentos
          </button>
          <button
            onClick={() => setTab("pedidos")}
            style={{
              padding: "12px 24px",
              border: "none",
              borderBottom: tab === "pedidos" ? "3px solid #ff6b35" : "none",
              background: "none",
              cursor: "pointer",
              fontWeight: tab === "pedidos" ? "700" : "400",
              color: tab === "pedidos" ? "#ff6b35" : "#666",
            }}
          >
            Meus Pedidos
          </button>
        </div>
      )}

      {/* TAB: Agendamentos */}
      {tab === "agendamentos" && (
        <>
          {agendamentosFiltrados.length === 0 ? (
            <div className="sem-agendamentos">
              <p>
                {filtroStatus 
                  ? `Nenhum agendamento com status "${getStatusLabel(filtroStatus)}"` 
                  : "Você ainda não tem agendamentos."}
              </p>
              {tipoUsuario === "cliente" && !filtroStatus && (
                <button
                  onClick={() => navigate("/buscar-adestradores")}
                  className="btn-buscar"
                >
                  Buscar Adestradores
                </button>
              )}
            </div>
          ) : (
            <div className="lista-agendamentos">
              {agendamentosFiltrados.map((agendamento) => (
                <div key={agendamento._id} className="card-agendamento">
                  <div className="agendamento-header">
                    <div className="info-principal">
                      <h3>
                        {tipoUsuario === "cliente" ? (
                          <>Sessão com {agendamento.adestrador?.nome}</>
                        ) : (
                          <>Sessão para {agendamento.cliente?.nome}</>
                        )}
                      </h3>
                      <div className="cao-info">
                        <FaDog />
                        <span>
                          {agendamento.cao?.nome} - {agendamento.cao?.raca}
                        </span>
                      </div>
                    </div>

                    <div
                      className="status-badge"
                      style={{
                        backgroundColor: getStatusColor(agendamento.status),
                      }}
                    >
                      {getStatusLabel(agendamento.status)}
                    </div>
                  </div>

                  <div className="agendamento-detalhes">
                    <div className="detalhe-item">
                      <FaClock />
                      <span>
                        {new Date(agendamento.data_hora).toLocaleString("pt-BR")}
                      </span>
                    </div>

                    <div className="detalhe-item">
                      <FaMapMarkerAlt />
                      <span>
                        {agendamento.endereco?.cidade || "Local não informado"}
                      </span>
                    </div>

                    <div className="servico-info">
                      <p>
                        <strong>Serviço:</strong> {agendamento.servico?.tipo}
                      </p>
                      <p>
                        <strong>Duração:</strong> {agendamento.servico?.duracao} min
                      </p>
                      <p>
                        <strong>Valor:</strong> R$ {agendamento.servico?.preco}
                      </p>
                    </div>

                    {agendamento.servico?.descricao && (
                      <div className="descricao-servico">
                        <p>
                          <strong>Objetivo:</strong> {agendamento.servico.descricao}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="acoes-agendamento">
                    <button
                      onClick={() =>
                        abrirChat(
                          agendamento._id,
                          tipoUsuario === "cliente"
                            ? agendamento.adestrador?._id
                            : agendamento.cliente?._id,
                        )
                      }
                      className="btn-chat"
                    >
                      <FaComments /> Chat
                    </button>

                    {/* Ações específicas por tipo de usuário e status */}
                    {tipoUsuario === "parceiro" &&
                      agendamento.status === "pendente" && (
                        <div className="acoes-parceiro">
                          <button
                            onClick={() =>
                              atualizarStatus(agendamento._id, "confirmado")
                            }
                            className="btn-confirmar"
                          >
                            Confirmar
                          </button>
                          <button
                            onClick={() =>
                              atualizarStatus(agendamento._id, "cancelado")
                            }
                            className="btn-cancelar"
                          >
                            Cancelar
                          </button>
                        </div>
                      )}

                    {tipoUsuario === "parceiro" &&
                      agendamento.status === "confirmado" && (
                        <button
                          onClick={() =>
                            atualizarStatus(agendamento._id, "em_andamento")
                          }
                          className="btn-iniciar"
                        >
                          Iniciar Serviço
                        </button>
                      )}

                    {tipoUsuario === "parceiro" &&
                      agendamento.status === "em_andamento" && (
                        <button
                          onClick={() => {
                            const relatorio = prompt(
                              "Adicione um relatório do serviço:",
                            );
                            if (relatorio) {
                              atualizarStatus(
                                agendamento._id,
                                "concluido",
                                relatorio,
                              );
                            }
                          }}
                          className="btn-concluir"
                        >
                          Concluir Serviço
                        </button>
                      )}

                    {tipoUsuario === "cliente" &&
                      agendamento.status === "concluido" &&
                      !agendamento.avaliado && (
                        <button
                          onClick={() => criarAvaliacao(agendamento._id)}
                          className="btn-avaliar"
                        >
                          Avaliar Sessão
                        </button>
                      )}
                  </div>

                  {agendamento.relatorio_adestrador && (
                    <div className="relatorio-sessao">
                      <h4>Relatório do Serviço:</h4>
                      <p>{agendamento.relatorio_adestrador}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* TAB: Pedidos */}
      {tab === "pedidos" && tipoUsuario === "cliente" && (
        <>
          {pedidosFiltrados.length === 0 ? (
            <div className="sem-agendamentos">
              <p>
                {filtroStatus 
                  ? `Nenhum pedido com status "${getStatusLabel(filtroStatus)}"` 
                  : "Você ainda não tem pedidos."}
              </p>
              {!filtroStatus && (
                <button
                  onClick={() => navigate("/produtos")}
                  className="btn-buscar"
                >
                  Ver Produtos
                </button>
              )}
            </div>
          ) : (
            <div className="agendamentos-list">
              {pedidosFiltrados.map((pedido) => (
                <div key={pedido._id} className="agendamento-card">
                  <div className="agendamento-header">
                    <h3>Pedido #{pedido._id.substring(0, 8)}</h3>
                    <span className={`status-badge status-${pedido.status === 'entregue' ? 'concluido' : pedido.status}`}>
                      {getStatusLabel(pedido.status === 'entregue' ? 'concluido' : pedido.status)}
                    </span>
                  </div>

                  <div className="agendamento-info">
                    <p><strong>Data:</strong> {new Date(pedido.criadoEm).toLocaleDateString()}</p>
                    <p><strong>Total:</strong> R$ {pedido.total?.toFixed(2).replace(".", ",")}</p>
                    <p><strong>Itens:</strong> {pedido.itens?.length || 0}</p>
                    
                    <div style={{ marginTop: "10px" }}>
                      <h4>Produtos:</h4>
                      {pedido.itens?.map((item, idx) => (
                        <div key={idx} style={{ 
                          padding: "10px", 
                          borderBottom: "1px solid #eee",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center"
                        }}>
                          <div>
                            <p><strong>{item.produto?.nome || "Produto"}</strong></p>
                            <p>{item.quantidade}x - R$ {(item.preco * item.quantidade).toFixed(2)}</p>
                          </div>
                          {pedido.status === "entregue" && (
                            <button
                              onClick={() => abrirModalAvaliacaoProduto(item.produto._id, item.produto.nome)}
                              style={{
                                backgroundColor: "#ffc107",
                                color: "white",
                                border: "none",
                                padding: "8px 16px",
                                borderRadius: "6px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                fontSize: "14px",
                                fontWeight: "600"
                              }}
                            >
                              <FaStar /> Avaliar
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {pedido.cupomAplicado && (
                      <p style={{ color: "#00cc66", marginTop: "10px" }}>
                        <strong>Cupom aplicado:</strong> {pedido.cupomAplicado.codigo} - Desconto: R$ {pedido.desconto?.toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal de Avaliação de Produto */}
      {modalAvaliacao && (
        <div 
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}
          onClick={fecharModalAvaliacao}
        >
          <div 
            style={{
              backgroundColor: "white",
              padding: "30px",
              borderRadius: "16px",
              maxWidth: "500px",
              width: "90%",
              boxShadow: "0 8px 32px rgba(0,0,0,0.2)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: "20px", color: "#333" }}>
              Avaliar Produto
            </h2>
            <h3 style={{ marginBottom: "20px", color: "#666", fontSize: "18px" }}>
              {modalAvaliacao.produtoNome}
            </h3>

            <form onSubmit={salvarAvaliacaoProduto}>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", fontWeight: "600", marginBottom: "10px" }}>
                  Nota:
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <FaStar
                      key={n}
                      size={32}
                      color={n <= notaAvaliacao ? "#ffc107" : "#ddd"}
                      onClick={() => setNotaAvaliacao(n)}
                      style={{ cursor: "pointer" }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", fontWeight: "600", marginBottom: "10px" }}>
                  Comentário (opcional):
                </label>
                <textarea
                  value={comentarioAvaliacao}
                  onChange={(e) => setComentarioAvaliacao(e.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="Conte sua experiência com o produto..."
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    fontSize: "14px",
                    resize: "vertical",
                    fontFamily: "inherit"
                  }}
                />
                <small style={{ color: "#999", fontSize: "12px" }}>
                  {comentarioAvaliacao.length}/500 caracteres
                </small>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={fecharModalAvaliacao}
                  style={{
                    padding: "10px 24px",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    backgroundColor: "#f5f5f5",
                    color: "#666"
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "10px 24px",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    background: "linear-gradient(135deg, #6c4ab6 0%, #8e6dc7 100%)",
                    color: "white"
                  }}
                >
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

export default MeusAgendamentos;
