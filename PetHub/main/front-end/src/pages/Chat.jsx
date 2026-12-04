import { API_URL } from "../services/api";
import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { FaPaperPlane, FaPaperclip } from "react-icons/fa";
import "./Chat.css";

const Chat = () => {
  const [searchParams] = useSearchParams();
  const agendamentoId = searchParams.get("agendamento");
  const outroUsuarioId = searchParams.get("com");

  const [mensagens, setMensagens] = useState([]);
  const [novaMensagem, setNovaMensagem] = useState("");
  const [arquivo, setArquivo] = useState(null);
  const [erro, setErro] = useState("");
  const [nomeOutroUsuario, setNomeOutroUsuario] = useState("");
  const [agendamento, setAgendamento] = useState(null);

  const userId = localStorage.getItem("userId");

  const marcarComoLidas = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      await fetch(API_URL + "/api/chat/marcar-como-lida", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          agendamentoId,
          remetente: outroUsuarioId,
        }),
      });
    } catch (error) {
      console.error("Erro ao marcar como lidas:", error);
    }
  }, [agendamentoId, outroUsuarioId]);

  const carregarMensagens = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/api/chat/conversa/${agendamentoId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setMensagens(data);

        const mensagensNaoLidas = data.filter(
          (m) =>
            m.remetente._id === outroUsuarioId &&
            m.destinatario._id === userId &&
            !m.visualizada,
        );

        if (mensagensNaoLidas.length > 0) {
          marcarComoLidas();
        }
      } else {
        setErro("Erro ao carregar mensagens.");
      }
    } catch (error) {
      console.error("Erro ao carregar mensagens:", error);
      setErro("Erro ao carregar mensagens.");
    }
  }, [agendamentoId, outroUsuarioId, userId, marcarComoLidas]);

  const buscarInfoAgendamento = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/api/agendamentos/${agendamentoId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setAgendamento(data);

        if (data.cliente && data.adestrador) {
          const outroUsuario =
            data.cliente._id === userId ? data.adestrador : data.cliente;
          setNomeOutroUsuario(outroUsuario.nome);
        }
      } else {
        setErro("Erro ao carregar informações do agendamento.");
      }
    } catch (error) {
      console.error("Erro ao buscar agendamento:", error);
      setErro("Erro ao carregar informações do agendamento.");
    }
  }, [agendamentoId, userId]);

  useEffect(() => {
    if (!agendamentoId || !outroUsuarioId) {
      setErro("Informações do chat incompletas.");
      return;
    }

    carregarMensagens();
    buscarInfoAgendamento();
  }, [agendamentoId, outroUsuarioId, carregarMensagens, buscarInfoAgendamento]);

  const enviarMensagem = async () => {
    if (!novaMensagem.trim() && !arquivo) return;

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("agendamentoId", agendamentoId);
      formData.append("destinatario", outroUsuarioId);
      formData.append("conteudo", novaMensagem);

      if (arquivo) {
        formData.append("arquivo", arquivo);
        formData.append("tipo", "documento");
      }

      const response = await fetch(API_URL + "/api/chat", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        setNovaMensagem("");
        setArquivo(null);
        carregarMensagens();
      } else {
        const data = await response.json();
        setErro(data.erro || "Erro ao enviar mensagem.");
      }
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
      setErro("Erro ao enviar mensagem.");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviarMensagem();
    }
  };

  if (erro && !agendamento) {
    return (
      <div className="chat-container">
        <div className="erro-chat">{erro}</div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>Chat - {nomeOutroUsuario || "Carregando..."}</h2>
        {agendamento && (
          <div className="info-agendamento">
            <p>
              Sessão:{" "}
              {new Date(agendamento.data_hora).toLocaleDateString("pt-BR")}
            </p>
            <p>Cão: {agendamento.cao.nome}</p>
            <p>Status: {agendamento.status}</p>
          </div>
        )}
      </div>

      <div className="mensagens-container">
        {mensagens.length === 0 ? (
          <div className="sem-mensagens">
            <p>Nenhuma mensagem ainda. Inicie a conversa!</p>
          </div>
        ) : (
          mensagens.map((msg, i) => (
            <div
              key={i}
              className={`mensagem ${msg.remetente._id === userId ? "enviada" : "recebida"}`}
            >
              <div className="mensagem-conteudo">
                <div className="mensagem-header">
                  <span className="remetente-nome">
                    {msg.remetente._id === userId ? "Você" : msg.remetente.nome}
                  </span>
                  <span className="mensagem-hora">
                    {new Date(msg.dataEnvio).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {msg.conteudo && (
                  <p className="mensagem-texto">{msg.conteudo}</p>
                )}

                {msg.arquivo && (
                  <div className="mensagem-arquivo">
                    <a
                      href={`${API_URL}${msg.arquivo.url}`}
                      download={msg.arquivo.nome}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      📎 {msg.arquivo.nome}
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="chat-input">
        <div className="input-container">
          <textarea
            value={novaMensagem}
            onChange={(e) => setNovaMensagem(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Digite sua mensagem..."
            rows={2}
          />

          <div className="chat-actions">
            <label className="btn-arquivo">
              <FaPaperclip />
              <input
                type="file"
                onChange={(e) => setArquivo(e.target.files[0])}
                style={{ display: "none" }}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
              />
            </label>

            <button onClick={enviarMensagem} className="btn-enviar">
              <FaPaperPlane />
            </button>
          </div>
        </div>

        {arquivo && (
          <div className="arquivo-selecionado">
            <span>Arquivo: {arquivo.name}</span>
            <button onClick={() => setArquivo(null)}>×</button>
          </div>
        )}
      </div>

      {erro && <div className="erro-chat">{erro}</div>}
    </div>
  );
};

export default Chat;
