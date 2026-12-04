import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./AgendamentoServico.css";

const AgendamentoServico = () => {
  const { servicoId } = useParams();
  const navigate = useNavigate();

  const [servico, setServico] = useState(null);
  const [pets, setPets] = useState([]);
  const [form, setForm] = useState({
    petId: "",
    data_hora: "",
    endereco: {
      rua: "",
      numero: "",
      bairro: "",
      cidade: "",
      cep: "",
      complemento: "",
    },
    observacoes: "",
  });

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarDados = async () => {
      try {
        const token = localStorage.getItem("token");

        console.log("🔍 Buscando serviço ID:", servicoId);

        // Buscar serviço
        const responseServico = await fetch(
          `${API_URL}/api/servicos/${servicoId}`
        );
        
        console.log("📡 Resposta do servidor:", responseServico.status);
        
        if (!responseServico.ok) {
          const errorData = await responseServico.json();
          console.error("❌ Erro ao buscar serviço:", errorData);
          throw new Error("Serviço não encontrado");
        }
        
        const dataServico = await responseServico.json();
        console.log("✅ Serviço encontrado:", dataServico);
        setServico(dataServico);

        // Buscar pets do cliente
        const responsePets = await fetch(API_URL + "/api/pets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (responsePets.ok) {
          const dataPets = await responsePets.json();
          setPets(dataPets);
          if (dataPets.length > 0) {
            setForm((prev) => ({ ...prev, petId: dataPets[0]._id }));
          }
        }
      } catch (error) {
        setErro("Erro ao carregar dados: " + error.message);
      } finally {
        setCarregando(false);
      }
    };

    buscarDados();
  }, [servicoId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setForm((prev) => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (!form.petId) {
      setErro("Selecione um pet");
      return;
    }

    if (!form.data_hora) {
      setErro("Selecione data e horário");
      return;
    }

    // VERIFICAR SE SERVIÇO TEM CRIADOR
    if (!servico.criador) {
      setErro("❌ Este serviço não está vinculado a nenhum parceiro. Entre em contato com o suporte.");
      console.error("Serviço sem criador:", servico);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      console.log("📝 Criando agendamento:", {
        servicoId: servico._id,
        criador: servico.criador,
        cliente: userId,
      });

      const agendamentoData = {
        cliente: userId,
        adestrador: servico.criador, // Parceiro que criou o serviço
        cao: form.petId,
        servico: {
          tipo: servico.titulo,
          descricao: servico.descricao,
          duracao: servico.duracao,
          preco: servico.preco,
        },
        data_hora: form.data_hora,
        endereco: form.endereco,
        observacoes_cliente: form.observacoes,
        status: "pendente",
      };

      const response = await fetch(API_URL + "/api/agendamentos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(agendamentoData),
      });

      const data = await response.json();

      if (response.ok) {
        setSucesso("Agendamento realizado com sucesso!");
        setTimeout(() => navigate("/meus-agendamentos"), 2000);
      } else {
        setErro(data.erro || "Erro ao criar agendamento");
      }
    } catch {
      setErro("Erro ao conectar com servidor");
    }
  };

  if (carregando) {
    return (
      <div className="agendamento-container">
        <p style={{ textAlign: "center", padding: "40px" }}>Carregando...</p>
      </div>
    );
  }

  if (!servico) {
    return (
      <div className="agendamento-container">
        <p style={{ textAlign: "center", padding: "40px", color: "red" }}>
          Serviço não encontrado
        </p>
      </div>
    );
  }

  return (
    <div className="agendamento-container">
      <div className="agendamento-header">
        <h1>Agendar Serviço</h1>
        <div className="servico-info">
          <h2>{servico.titulo}</h2>
          <p>{servico.descricao}</p>
          <div style={{ display: "flex", gap: "20px", marginTop: "10px" }}>
            <span>
              💰 <strong>R$ {servico.preco?.toFixed(2).replace(".", ",")}</strong>
            </span>
            <span>⏱️ Duração: {servico.duracao} min</span>
          </div>
        </div>
      </div>

      {pets.length === 0 ? (
        <div className="alert alert-warning">
          <p>⚠️ Você precisa cadastrar um pet antes de agendar.</p>
          <button
            onClick={() => navigate("/meus-pets")}
            style={{
              marginTop: "10px",
              padding: "10px 20px",
              backgroundColor: "#ff6b35",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Cadastrar Pet
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="agendamento-form">
          {erro && <div className="alert alert-error">{erro}</div>}
          {sucesso && <div className="alert alert-success">{sucesso}</div>}

          {/* Selecionar Pet */}
          <div className="form-section">
            <h3>🐾 Selecione o Pet</h3>
            <select
              name="petId"
              value={form.petId}
              onChange={handleChange}
              required
              className="form-input"
            >
              <option value="">Selecione um pet</option>
              {pets.map((pet) => (
                <option key={pet._id} value={pet._id}>
                  {pet.nome} - {pet.especie} ({pet.raca})
                </option>
              ))}
            </select>
          </div>

          {/* Data e Horário */}
          <div className="form-section">
            <h3>📅 Data e Horário</h3>
            <input
              type="datetime-local"
              name="data_hora"
              value={form.data_hora}
              onChange={handleChange}
              required
              className="form-input"
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>

          {/* Endereço */}
          <div className="form-section">
            <h3>📍 Endereço do Atendimento</h3>
            <div className="form-grid">
              <input
                type="text"
                name="endereco.rua"
                placeholder="Rua *"
                value={form.endereco.rua}
                onChange={handleChange}
                required
                className="form-input"
              />
              <input
                type="text"
                name="endereco.numero"
                placeholder="Número *"
                value={form.endereco.numero}
                onChange={handleChange}
                required
                className="form-input"
                style={{ gridColumn: "span 1" }}
              />
              <input
                type="text"
                name="endereco.bairro"
                placeholder="Bairro *"
                value={form.endereco.bairro}
                onChange={handleChange}
                required
                className="form-input"
              />
              <input
                type="text"
                name="endereco.cidade"
                placeholder="Cidade *"
                value={form.endereco.cidade}
                onChange={handleChange}
                required
                className="form-input"
              />
              <input
                type="text"
                name="endereco.cep"
                placeholder="CEP *"
                value={form.endereco.cep}
                onChange={handleChange}
                required
                className="form-input"
              />
              <input
                type="text"
                name="endereco.complemento"
                placeholder="Complemento"
                value={form.endereco.complemento}
                onChange={handleChange}
                className="form-input"
              />
            </div>
          </div>

          {/* Observações */}
          <div className="form-section">
            <h3>📝 Observações</h3>
            <textarea
              name="observacoes"
              value={form.observacoes}
              onChange={handleChange}
              placeholder="Informações adicionais sobre o atendimento..."
              className="form-input"
              rows="4"
            />
          </div>

          {/* Resumo e Ações */}
          <div className="form-section resumo-section">
            <h3>💵 Resumo do Agendamento</h3>
            <div className="resumo-item">
              <span>Serviço:</span>
              <strong>{servico.titulo}</strong>
            </div>
            <div className="resumo-item">
              <span>Valor:</span>
              <strong>R$ {servico.preco?.toFixed(2).replace(".", ",")}</strong>
            </div>
            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button type="submit" className="btn-primary">
                Confirmar Agendamento
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default AgendamentoServico;
