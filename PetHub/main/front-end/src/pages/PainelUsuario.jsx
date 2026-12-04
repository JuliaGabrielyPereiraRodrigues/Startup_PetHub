import { API_URL } from "../services/api";
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  FaUser,
  FaCalendarAlt,
  FaStar,
  FaDog,
  FaPlus,
  FaComments,
  FaClock,
  FaCheck,
  FaBoxOpen,
  FaTicketAlt,
} from "react-icons/fa";
import "./PainelUsuario.css";

const PainelUsuario = () => {
  const [estatisticas, setEstatisticas] = useState({
    agendamentosTotal: 0,
    agendamentosPendentes: 0,
    agendamentosHoje: 0,
    avaliacaoMedia: 0,
    totalPets: 0,
    totalProdutos: 0,
    totalServicos: 0,
    totalPedidos: 0,
    pedidosPendentes: 0,
    totalCupons: 0,
  });
  const [agendamentosRecentes, setAgendamentosRecentes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const tipoUsuario = localStorage.getItem("tipoUsuario");
  const nomeUsuario = localStorage.getItem("nomeUsuario");

  const carregarDados = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      const responseAgendamentos = await fetch(
        API_URL + "/api/agendamentos",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (responseAgendamentos.ok) {
        const agendamentos = await responseAgendamentos.json();

        const hoje = new Date().toDateString();
        const pendentes = agendamentos.filter(
          (a) => a.status === "pendente",
        ).length;
        const agendamentosHoje = agendamentos.filter(
          (a) => new Date(a.data_hora).toDateString() === hoje,
        ).length;

        setEstatisticas((prev) => ({
          ...prev,
          agendamentosTotal: agendamentos.length,
          agendamentosPendentes: pendentes,
          agendamentosHoje,
        }));

        setAgendamentosRecentes(agendamentos.slice(0, 5));
      }

      if (tipoUsuario === "parceiro") {
        const userId = localStorage.getItem("userId");
        const responseAvaliacoes = await fetch(
          `${API_URL}/api/avaliacoes/adestrador/${userId}`,
        );

        if (responseAvaliacoes.ok) {
          const avaliacoes = await responseAvaliacoes.json();
          const media =
            avaliacoes.length > 0
              ? avaliacoes.reduce((acc, av) => acc + av.nota, 0) /
                avaliacoes.length
              : 0;

          setEstatisticas((prev) => ({
            ...prev,
            avaliacaoMedia: media,
          }));
        }

        // Buscar produtos do parceiro
        const responseProdutos = await fetch(
          API_URL + "/api/produtos/parceiro/meus",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (responseProdutos.ok) {
          const produtos = await responseProdutos.json();
          setEstatisticas((prev) => ({
            ...prev,
            totalProdutos: produtos.length,
          }));
        }

        // Buscar serviços do parceiro
        const responseServicos = await fetch(
          API_URL + "/api/servicos/parceiro/meus",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (responseServicos.ok) {
          const servicos = await responseServicos.json();
          setEstatisticas((prev) => ({
            ...prev,
            totalServicos: servicos.length,
          }));
        }

        // Buscar cupons do parceiro
        const responseCupons = await fetch(
          API_URL + "/api/cupons/meus",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (responseCupons.ok) {
          const cupons = await responseCupons.json();
          console.log("🎫 Cupons retornados do backend:", cupons);
          console.log("🎫 Total de cupons:", cupons.length);
          
          const hoje = new Date();
          console.log("📅 Data de hoje:", hoje);
          
          cupons.forEach(c => {
            const dataValidade = new Date(c.dataValidade);
            console.log(`🎫 Cupom ${c.codigo}: ativo=${c.ativo}, validade=${dataValidade}, válido=${dataValidade >= hoje}`);
          });
          
          const cuponsAtivos = cupons.filter(c => c.ativo && new Date(c.dataValidade) >= hoje);
          console.log("✅ Cupons ativos filtrados:", cuponsAtivos.length);
          
          setEstatisticas((prev) => ({
            ...prev,
            totalCupons: cuponsAtivos.length,
          }));
        } else {
          console.error("❌ Erro ao buscar cupons:", await responseCupons.text());
        }
      }

      // Buscar dados do cliente
      if (tipoUsuario === "cliente") {
        // Buscar pets
        const responsePets = await fetch(
          API_URL + "/api/pets",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (responsePets.ok) {
          const pets = await responsePets.json();
          setEstatisticas((prev) => ({
            ...prev,
            totalPets: pets.length,
          }));
        }

        // Buscar pedidos
        const responsePedidos = await fetch(
          API_URL + "/api/pedidos",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (responsePedidos.ok) {
          const pedidos = await responsePedidos.json();
          console.log("📦 Pedidos do cliente:", pedidos);
          console.log("📦 Total de pedidos:", pedidos.length);
          
          const pendentes = pedidos.filter((p) => p.status === "pendente").length;
          const entregues = pedidos.filter((p) => p.status === "entregue").length;
          
          console.log("📦 Pedidos pendentes:", pendentes);
          console.log("📦 Pedidos entregues:", entregues);
          
          setEstatisticas((prev) => ({
            ...prev,
            totalPedidos: pedidos.length,
            pedidosPendentes: pendentes,
          }));
        } else {
          console.error("❌ Erro ao buscar pedidos:", await responsePedidos.text());
        }
      }
    } catch {
      setErro("Erro ao carregar dados do painel");
    } finally {
      setCarregando(false);
    }
  }, [tipoUsuario]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  useEffect(() => {
    // Listener para recarregar quando avatar for atualizado
    const handleAvatarUpdate = () => {
      carregarDados();
    };

    window.addEventListener("avatarUpdated", handleAvatarUpdate);

    return () => {
      window.removeEventListener("avatarUpdated", handleAvatarUpdate);
    };
  }, [carregarDados]);

  const getStatusColor = (status) => {
    const colors = {
      pendente: "#f39c12",
      confirmado: "#27ae60",
      em_andamento: "#3498db",
      concluido: "#2ecc71",
      cancelado: "#e74c3c",
    };
    return colors[status] || "#95a5a6";
  };

  if (carregando) return <div className="loading">Carregando painel...</div>;

  return (
    <div className="painel-usuario">
      <div className="painel-header">
        <h1>
          <FaUser />
          Bem-vindo, {nomeUsuario}!
        </h1>
        <p>
          {tipoUsuario === "cliente"
            ? "Gerencie seus agendamentos e encontre parceiros"
            : "Administre seus produtos, serviços e agendamentos"}
        </p>
      </div>

      {erro && <div className="erro-message">{erro}</div>}

      {/* Cards de Estatísticas */}
      <div className="estatisticas-grid">
        <div className="card-estatistica">
          <div className="stat-icon">
            <FaCalendarAlt />
          </div>
          <div className="stat-info">
            <h3>{estatisticas.agendamentosTotal}</h3>
            <p>Total de Agendamentos</p>
          </div>
        </div>

        <div className="card-estatistica">
          <div className="stat-icon pendente">
            <FaClock />
          </div>
          <div className="stat-info">
            <h3>{estatisticas.agendamentosPendentes}</h3>
            <p>Pendentes</p>
          </div>
        </div>

        <div className="card-estatistica">
          <div className="stat-icon hoje">
            <FaCalendarAlt />
          </div>
          <div className="stat-info">
            <h3>{estatisticas.agendamentosHoje}</h3>
            <p>Hoje</p>
          </div>
        </div>

        {tipoUsuario === "parceiro" && (
          <>
            <div className="card-estatistica">
              <div className="stat-icon avaliacao">
                <FaStar />
              </div>
              <div className="stat-info">
                <h3>{estatisticas.avaliacaoMedia.toFixed(1)}</h3>
                <p>Avaliação Média</p>
              </div>
            </div>

            <div className="card-estatistica">
              <div className="stat-icon produtos">
                <FaBoxOpen />
              </div>
              <div className="stat-info">
                <h3>{estatisticas.totalProdutos}</h3>
                <p>Produtos Cadastrados</p>
              </div>
            </div>

            <div className="card-estatistica">
              <div className="stat-icon servicos">
                <FaCalendarAlt />
              </div>
              <div className="stat-info">
                <h3>{estatisticas.totalServicos}</h3>
                <p>Serviços Oferecidos</p>
              </div>
            </div>

            <div className="card-estatistica">
              <div className="stat-icon cupons">
                <FaTicketAlt />
              </div>
              <div className="stat-info">
                <h3>{estatisticas.totalCupons}</h3>
                <p>Cupons Ativos</p>
              </div>
            </div>
          </>
        )}

        {tipoUsuario === "cliente" && (
          <>
            <div className="card-estatistica">
              <div className="stat-icon pets">
                <FaDog />
              </div>
              <div className="stat-info">
                <h3>{estatisticas.totalPets}</h3>
                <p>Meus Pets</p>
              </div>
            </div>

            <div className="card-estatistica">
              <div className="stat-icon pedidos">
                <FaBoxOpen />
              </div>
              <div className="stat-info">
                <h3>{estatisticas.totalPedidos}</h3>
                <p>Pedidos Realizados</p>
              </div>
            </div>

            <div className="card-estatistica">
              <div className="stat-icon pendente">
                <FaClock />
              </div>
              <div className="stat-info">
                <h3>{estatisticas.pedidosPendentes}</h3>
                <p>Pedidos Pendentes</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Ações Rápidas */}
      <div className="acoes-rapidas">
        <h2>Ações Rápidas</h2>
        <div className="acoes-grid">
          {tipoUsuario === "cliente" ? (
            <>
              <Link to="/meus-agendamentos" className="card-acao">
                <FaCalendarAlt />
                <h3>Meus Agendamentos</h3>
                <p>Visualize e gerencie suas sessões</p>
              </Link>
              <Link to="/meus-pets" className="card-acao">
                <FaDog />
                <h3>Meus Pets</h3>
                <p>Gerencie informações dos pets</p>
              </Link>
              <Link to="/historico" className="card-acao">
                <FaClock />
                <h3>Histórico</h3>
                <p>Veja todo seu histórico</p>
              </Link>
            </>
          ) : (
            <>
              <Link to="/gerenciar-ofertas" className="card-acao">
                <FaBoxOpen />
                <h3>Meus Produtos e Serviços</h3>
                <p>Crie e gerencie suas ofertas</p>
              </Link>
              <Link to="/gerenciar-cupons" className="card-acao">
                <FaTicketAlt />
                <h3>Cupons de Desconto</h3>
                <p>Crie cupons para atrair clientes</p>
              </Link>
              <Link to="/gerenciar-pedidos" className="card-acao">
                <FaBoxOpen />
                <h3>Pedidos Recebidos</h3>
                <p>Gerencie status dos pedidos</p>
              </Link>
              <Link to="/meus-agendamentos" className="card-acao">
                <FaCalendarAlt />
                <h3>Gerenciar Agendamentos</h3>
                <p>Visualize pedidos de clientes</p>
              </Link>
              <Link to="/historico" className="card-acao">
                <FaClock />
                <h3>Histórico</h3>
                <p>Veja todo seu histórico</p>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Agendamentos Recentes */}
      <div className="agendamentos-recentes">
        <div className="secao-header">
          <h2>Agendamentos Recentes</h2>
          <Link to="/meus-agendamentos" className="ver-todos-link">
            Ver Todos
          </Link>
        </div>

        {agendamentosRecentes.length === 0 ? (
          <div className="sem-agendamentos">
            <FaCalendarAlt />
            <p>Nenhum agendamento encontrado</p>
          </div>
        ) : (
          <div className="lista-agendamentos-painel">
            {agendamentosRecentes.map((agendamento) => (
              <div key={agendamento._id} className="card-agendamento-resumo">
                <div className="agendamento-info">
                  <div className="agendamento-titulo">
                    <FaDog />
                    <div>
                      <h4>
                        {tipoUsuario === "cliente"
                          ? `Sessão com ${agendamento.adestrador?.nome}`
                          : `${agendamento.cliente?.nome} - ${agendamento.cao?.nome}`}
                      </h4>
                      <p>
                        {new Date(agendamento.data_hora).toLocaleString(
                          "pt-BR",
                        )}
                      </p>
                    </div>
                  </div>

                  <div
                    className="status-badge-pequeno"
                    style={{
                      backgroundColor: getStatusColor(agendamento.status),
                    }}
                  >
                    {agendamento.status}
                  </div>
                </div>

                <div className="agendamento-acoes">
                  <Link
                    to={`/chat?agendamento=${agendamento._id}&com=${
                      tipoUsuario === "cliente"
                        ? agendamento.adestrador?._id
                        : agendamento.cliente?._id
                    }`}
                    className="btn-chat-pequeno"
                  >
                    <FaComments />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PainelUsuario;
