import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell, FaTimes, FaCheck } from "react-icons/fa";
import "./Notificacoes.css";

const Notificacoes = () => {
  const [notificacoes, setNotificacoes] = useState([]);
  const [naoLidas, setNaoLidas] = useState(0);
  const [mostrar, setMostrar] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const carregarNotificacoes = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/notificacoes", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setNotificacoes(data.notificacoes);
        setNaoLidas(data.naoLidas);
      }
    } catch (error) {
      console.error("Erro ao carregar notificações:", error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      carregarNotificacoes();
      // Atualizar a cada 30 segundos
      const interval = setInterval(carregarNotificacoes, 30000);
      return () => clearInterval(interval);
    }
  }, []);

  const marcarComoLida = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`${API_URL}/api/notificacoes/${id}/ler`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      carregarNotificacoes();
    } catch (error) {
      console.error("Erro ao marcar notificação:", error);
    }
  };

  const marcarTodasComoLidas = async () => {
    setCarregando(true);
    try {
      const token = localStorage.getItem("token");
      await fetch(API_URL + "/api/notificacoes/ler-todas", {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      carregarNotificacoes();
    } catch (error) {
      console.error("Erro ao marcar todas:", error);
    } finally {
      setCarregando(false);
    }
  };

  const excluirNotificacao = async (id, e) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      await fetch(`${API_URL}/api/notificacoes/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      carregarNotificacoes();
    } catch (error) {
      console.error("Erro ao excluir notificação:", error);
    }
  };

  const handleNotificacaoClick = (notificacao) => {
    if (!notificacao.lida) {
      marcarComoLida(notificacao._id);
    }
    if (notificacao.link) {
      navigate(notificacao.link);
      setMostrar(false);
    }
  };

  const formatarTempo = (data) => {
    const agora = new Date();
    const dataNotificacao = new Date(data);
    const diferenca = Math.floor((agora - dataNotificacao) / 1000); // em segundos

    if (diferenca < 60) return "Agora";
    if (diferenca < 3600) return `${Math.floor(diferenca / 60)}min atrás`;
    if (diferenca < 86400) return `${Math.floor(diferenca / 3600)}h atrás`;
    if (diferenca < 604800) return `${Math.floor(diferenca / 86400)}d atrás`;
    return dataNotificacao.toLocaleDateString();
  };

  return (
    <div className="notificacoes-wrapper">
      <button
        className="notificacoes-btn"
        onClick={() => setMostrar(!mostrar)}
        aria-label="Notificações"
        aria-expanded={mostrar}
      >
        <FaBell />
        {naoLidas > 0 && (
          <span className="notificacoes-badge">{naoLidas}</span>
        )}
      </button>

      {mostrar && (
        <>
          <div
            className="notificacoes-overlay"
            onClick={() => setMostrar(false)}
          />
          <div className="notificacoes-painel">
            <div className="notificacoes-header">
              <h3>Notificações</h3>
              {naoLidas > 0 && (
                <button
                  onClick={marcarTodasComoLidas}
                  disabled={carregando}
                  className="btn-marcar-todas"
                >
                  <FaCheck /> Marcar todas como lidas
                </button>
              )}
            </div>

            <div className="notificacoes-lista">
              {notificacoes.length === 0 ? (
                <div className="notificacoes-vazio">
                  <FaBell size={50} />
                  <p>Nenhuma notificação</p>
                </div>
              ) : (
                notificacoes.map((notif) => (
                  <div
                    key={notif._id}
                    className={`notificacao-item ${notif.lida ? "lida" : "nao-lida"}`}
                    onClick={() => handleNotificacaoClick(notif)}
                  >
                    {!notif.lida && <div className="notificacao-indicador" />}
                    <div className="notificacao-conteudo">
                      <h4>{notif.titulo}</h4>
                      <p>{notif.mensagem}</p>
                      <span className="notificacao-tempo">
                        {formatarTempo(notif.criadaEm)}
                      </span>
                    </div>
                    <button
                      className="notificacao-excluir"
                      onClick={(e) => excluirNotificacao(notif._id, e)}
                      aria-label="Excluir notificação"
                    >
                      <FaTimes />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Notificacoes;
