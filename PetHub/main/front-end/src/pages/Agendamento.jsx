import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./Agendamento.css";

const tiposServico = [
  { value: "avaliacao", label: "Avaliação Inicial", duracao: 60 },
  { value: "sessao_individual", label: "Sessão Individual", duracao: 60 },
  { value: "pacote_sessoes", label: "Pacote de Sessões", duracao: 60 },
];

const Agendamento = () => {
  const { adestradorId } = useParams();
  const navigate = useNavigate();

  const [adestrador, setAdestrador] = useState(null);
  const [form, setForm] = useState({
    cao: {
      nome: "",
      raca: "",
      idade: "",
      peso: "",
      temperamento: "",
      problemas_comportamentais: [],
      observacoes: "",
    },
    servico: {
      tipo: "",
      especialidade: "",
      descricao: "",
      duracao: 60,
    },
    data_hora: "",
    endereco: {
      rua: "",
      numero: "",
      bairro: "",
      cidade: "",
      cep: "",
      complemento: "",
    },
    observacoes_cliente: "",
  });

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(true);

  const getImageUrl = (avatar) => {
    if (!avatar) return "/api/placeholder/60/60";
    if (avatar.startsWith("http")) return avatar;
    return `${API_URL}${avatar}`;
  };

  useEffect(() => {
    const buscarAdestrador = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/adestradores/${adestradorId}`,
        );
        if (!response.ok) throw new Error("Adestrador não encontrado");

        const data = await response.json();
        setAdestrador(data);

        setForm((prev) => ({
          ...prev,
          servico: {
            ...prev.servico,
            preco: data.preco_por_hora,
          },
        }));
      } catch {
        setErro("Erro ao carregar dados do adestrador");
      } finally {
        setCarregando(false);
      }
    };

    buscarAdestrador();
  }, [adestradorId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("cao.")) {
      const field = name.split(".")[1];
      setForm((prev) => ({
        ...prev,
        cao: { ...prev.cao, [field]: value },
      }));
    } else if (name.startsWith("servico.")) {
      const field = name.split(".")[1];
      let newValue = value;

      if (field === "tipo") {
        const tipoSelecionado = tiposServico.find((t) => t.value === value);
        setForm((prev) => ({
          ...prev,
          servico: {
            ...prev.servico,
            [field]: newValue,
            duracao: tipoSelecionado?.duracao || 60,
          },
        }));
        return;
      }

      setForm((prev) => ({
        ...prev,
        servico: { ...prev.servico, [field]: newValue },
      }));
    } else if (name.startsWith("endereco.")) {
      const field = name.split(".")[1];
      setForm((prev) => ({
        ...prev,
        endereco: { ...prev.endereco, [field]: value },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleProblemasChange = (problema) => {
    setForm((prev) => ({
      ...prev,
      cao: {
        ...prev.cao,
        problemas_comportamentais: prev.cao.problemas_comportamentais.includes(
          problema,
        )
          ? prev.cao.problemas_comportamentais.filter((p) => p !== problema)
          : [...prev.cao.problemas_comportamentais, problema],
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (!form.cao.nome || !form.servico.tipo || !form.data_hora) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    setCarregando(true);

    try {
      const token = localStorage.getItem("token");
      
      // Determinar o ID correto do adestrador
      const adestradorIdParaEnviar = adestrador.userId?._id || adestrador.userId || adestradorId;
      
      console.log("Enviando agendamento com adestrador ID:", adestradorIdParaEnviar);

      const response = await fetch(API_URL + "/api/agendamentos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          adestrador: adestradorIdParaEnviar,
          servico: {
            ...form.servico,
            preco: adestrador.preco_por_hora,
          },
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSucesso("Agendamento criado com sucesso!");
        setTimeout(() => {
          navigate("/meus-agendamentos");
        }, 2000);
      } else {
        setErro(data.erro || "Erro ao criar agendamento.");
        console.error("Erro do servidor:", data);
      }
    } catch (err) {
      setErro("Erro na comunicação com o servidor.");
      console.error("Erro na requisição:", err);
    } finally {
      setCarregando(false);
    }
  };

  if (carregando) return <div className="loading">Carregando...</div>;
  if (!adestrador)
    return <div className="erro-message">Adestrador não encontrado</div>;

  const problemasComportamentais = [
    "Pula nas pessoas",
    "Puxa a coleira",
    "Late excessivamente",
    "Destrói objetos",
    "Não obedece comandos",
    "Agressivo com outros cães",
    "Medo/ansiedade",
    "Faz necessidades em casa",
    "Outro",
  ];

  return (
    <div className="agendamento-container">
      <h2>Agendar Sessão com {adestrador.userId.nome}</h2>

      <div className="adestrador-resumo">
        <img
          src={getImageUrl(adestrador.userId?.avatar)}
          alt={adestrador.userId.nome}
          className="avatar-pequeno"
        />
        <div>
          <h3>{adestrador.userId.nome}</h3>
          <p>R$ {adestrador.preco_por_hora}/hora</p>
          <p>{adestrador.userId.endereco?.cidade}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="form-agendamento">
        {/* Dados do Cão */}
        <fieldset>
          <legend>Dados do seu Cão</legend>

          <label>
            Nome do Cão *:
            <input
              type="text"
              name="cao.nome"
              value={form.cao.nome}
              onChange={handleChange}
              required
            />
          </label>

          <div className="form-row">
            <label>
              Raça:
              <input
                type="text"
                name="cao.raca"
                value={form.cao.raca}
                onChange={handleChange}
                placeholder="Ex: Golden Retriever"
              />
            </label>

            <label>
              Idade (anos):
              <input
                type="number"
                name="cao.idade"
                value={form.cao.idade}
                onChange={handleChange}
                min="0"
                max="20"
              />
            </label>

            <label>
              Peso (kg):
              <input
                type="number"
                name="cao.peso"
                value={form.cao.peso}
                onChange={handleChange}
                min="1"
                max="100"
              />
            </label>
          </div>

          <label>
            Temperamento:
            <select
              name="cao.temperamento"
              value={form.cao.temperamento}
              onChange={handleChange}
            >
              <option value="">Selecione...</option>
              <option value="calmo">Calmo</option>
              <option value="agitado">Agitado</option>
              <option value="brincalhao">Brincalhão</option>
              <option value="timido">Tímido</option>
              <option value="agressivo">Agressivo</option>
              <option value="ansioso">Ansioso</option>
            </select>
          </label>

          <div className="problemas-comportamentais">
            <label>Problemas Comportamentais:</label>
            <div className="checkbox-grid">
              {problemasComportamentais.map((problema) => (
                <label key={problema} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.cao.problemas_comportamentais.includes(
                      problema,
                    )}
                    onChange={() => handleProblemasChange(problema)}
                  />
                  {problema}
                </label>
              ))}
            </div>
          </div>

          <label>
            Observações sobre o cão:
            <textarea
              name="cao.observacoes"
              value={form.cao.observacoes}
              onChange={handleChange}
              rows={3}
              placeholder="Informações adicionais importantes sobre seu cão..."
            />
          </label>
        </fieldset>

        {/* Tipo de Serviço */}
        <fieldset>
          <legend>Tipo de Serviço</legend>

          <label>
            Tipo de Serviço *:
            <select
              name="servico.tipo"
              value={form.servico.tipo}
              onChange={handleChange}
              required
            >
              <option value="">Selecione...</option>
              {tiposServico.map((tipo) => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label} - {tipo.duracao} min
                </option>
              ))}
            </select>
          </label>

          <label>
            Especialidade:
            <select
              name="servico.especialidade"
              value={form.servico.especialidade}
              onChange={handleChange}
            >
              <option value="">Selecione...</option>
              {adestrador.especialidades?.map((esp) => (
                <option key={esp} value={esp}>
                  {esp.replace("_", " ")}
                </option>
              ))}
            </select>
          </label>

          <label>
            Descrição específica do que deseja trabalhar:
            <textarea
              name="servico.descricao"
              value={form.servico.descricao}
              onChange={handleChange}
              rows={3}
              placeholder="Descreva os objetivos específicos para esta sessão..."
            />
          </label>
        </fieldset>

        {/* Data e Hora */}
        <fieldset>
          <legend>Data e Horário</legend>

          <label>
            Data e Hora *:
            <input
              type="datetime-local"
              name="data_hora"
              value={form.data_hora}
              onChange={handleChange}
              min={new Date().toISOString().slice(0, 16)}
              required
            />
          </label>
        </fieldset>

        {/* Local do Atendimento */}
        <fieldset>
          <legend>Local do Atendimento</legend>

          <div className="form-row">
            <label>
              Rua:
              <input
                type="text"
                name="endereco.rua"
                value={form.endereco.rua}
                onChange={handleChange}
              />
            </label>
            <label>
              Número:
              <input
                type="text"
                name="endereco.numero"
                value={form.endereco.numero}
                onChange={handleChange}
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Bairro:
              <input
                type="text"
                name="endereco.bairro"
                value={form.endereco.bairro}
                onChange={handleChange}
              />
            </label>
            <label>
              Cidade:
              <input
                type="text"
                name="endereco.cidade"
                value={form.endereco.cidade}
                onChange={handleChange}
              />
            </label>
            <label>
              CEP:
              <input
                type="text"
                name="endereco.cep"
                value={form.endereco.cep}
                onChange={handleChange}
              />
            </label>
          </div>

          <label>
            Complemento:
            <input
              type="text"
              name="endereco.complemento"
              value={form.endereco.complemento}
              onChange={handleChange}
              placeholder="Apartamento, casa, portão, etc."
            />
          </label>
        </fieldset>

        {/* Observações */}
        <label>
          Observações para o adestrador:
          <textarea
            name="observacoes_cliente"
            value={form.observacoes_cliente}
            onChange={handleChange}
            rows={3}
            placeholder="Informações adicionais importantes..."
          />
        </label>

        {/* Resumo do Preço */}
        <div className="resumo-preco">
          <h3>Resumo do Valor</h3>
          <p>Preço por hora: R$ {adestrador.preco_por_hora}</p>
          <p>Duração: {form.servico.duracao || 60} minutos</p>
          <p>
            <strong>Total: R$ {adestrador.preco_por_hora}</strong>
          </p>
        </div>

        {erro && <div className="erro-message">{erro}</div>}
        {sucesso && <div className="sucesso-message">{sucesso}</div>}

        <button
          type="submit"
          className="btn-agendar-sessao"
          disabled={carregando}
        >
          {carregando ? "Agendando..." : "Confirmar Agendamento"}
        </button>
      </form>
    </div>
  );
};

export default Agendamento;
