import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import "./CriarPerfil.css";

const especialidadesOpcoes = [
  // Adestramento
  { label: "Adestramento Básico", value: "adestramento_basico" },
  { label: "Adestramento Avançado", value: "adestramento_avancado" },
  { label: "Comportamento Agressivo", value: "comportamento_agressivo" },
  { label: "Ansiedade de Separação", value: "ansiedade_separacao" },
  { label: "Socialização", value: "socializacao" },
  { label: "Adestramento de Filhotes", value: "adestramento_filhotes" },
  { label: "Cães Idosos", value: "caes_idosos" },
  { label: "Problemas Comportamentais", value: "problemas_comportamentais" },
  // Estética
  { label: "Banho e Tosa", value: "banho_tosa" },
  { label: "Tosa Higiênica", value: "tosa_higienica" },
  { label: "Hidratação", value: "hidratacao" },
  { label: "Escovação", value: "escovacao" },
  // Saúde
  { label: "Veterinária", value: "veterinaria" },
  { label: "Veterinária Emergência", value: "veterinaria_emergencia" },
  { label: "Vacinas", value: "vacinas" },
  { label: "Consultas", value: "consultas" },
  { label: "Cirurgias", value: "cirurgias" },
  { label: "Exames", value: "exames" },
  // Hospedagem e Cuidados
  { label: "Hotel Pet", value: "hotel_pet" },
  { label: "Creche Pet", value: "creche_pet" },
  { label: "Pet Sitting", value: "pet_sitting" },
  { label: "Passeio", value: "passeio" },
  // Outros Serviços
  { label: "Transporte Pet", value: "transporte_pet" },
  { label: "Fotografia Pet", value: "fotografia_pet" },
  { label: "Fisioterapia", value: "fisioterapia" },
  { label: "Acupuntura", value: "acupuntura" },
  // Produtos
  { label: "Venda de Rações", value: "venda_racoes" },
  { label: "Venda de Acessórios", value: "venda_acessorios" },
  { label: "Venda de Medicamentos", value: "venda_medicamentos" },
  { label: "Venda de Brinquedos", value: "venda_brinquedos" },
];

const diasSemana = [
  "segunda",
  "terca",
  "quarta",
  "quinta",
  "sexta",
  "sabado",
  "domingo",
];

const CriarPerfil = () => {
  const [form, setForm] = useState({
    especialidades: [],
    experiencia: "",
    certificacoes: [""],
    descricao: "",
    preco_por_hora: "",
    raio_atendimento: 10,
    disponibilidade: {
      segunda: [],
      terca: [],
      quarta: [],
      quinta: [],
      sexta: [],
      sabado: [],
      domingo: [],
    },
  });

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [isEdicao, setIsEdicao] = useState(false);
  const [adestradorId, setAdestradorId] = useState(null);
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    carregarPerfil();
  }, []);

  const carregarPerfil = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setCarregandoDados(false);
      return;
    }

    try {
      const response = await fetch(
        API_URL + "/api/adestradores/meu-perfil",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.status === 200) {
        const perfil = await response.json();

        // MODO EDIÇÃO - perfil encontrado
        setIsEdicao(true);
        setAdestradorId(perfil._id);

        setForm({
          especialidades: perfil.especialidades || [],
          experiencia: perfil.experiencia || "",
          certificacoes:
            perfil.certificacoes?.length > 0 ? perfil.certificacoes : [""],
          descricao: perfil.descricao || "",
          preco_por_hora: perfil.preco_por_hora || "",
          raio_atendimento: perfil.raio_atendimento || 10,
          disponibilidade: perfil.disponibilidade || {
            segunda: [],
            terca: [],
            quarta: [],
            quinta: [],
            sexta: [],
            sabado: [],
            domingo: [],
          },
        });

        // Definir avatar preview se existe
        if (perfil.userId?.avatar) {
          const avatarUrl = perfil.userId.avatar.startsWith("http")
            ? perfil.userId.avatar
            : `${API_URL}${perfil.userId.avatar}`;
          setAvatarPreview(avatarUrl);
        }
      } else if (response.status === 404) {
        // MODO CRIAÇÃO - perfil não encontrado (normal para novos parceiros)
        console.log("⚠️ Perfil não encontrado - modo criação ativado");
        setIsEdicao(false);
      }
    } catch (error) {
      console.error("Erro ao carregar perfil:", error);
    }

    setCarregandoDados(false);
  };

  const handleChange = (e) => {
    const { name, value, checked } = e.target;

    if (name === "especialidades") {
      setForm((prev) => ({
        ...prev,
        especialidades: checked
          ? [...prev.especialidades, value]
          : prev.especialidades.filter((esp) => esp !== value),
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        // 5MB
        setErro("Imagem deve ter no máximo 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        setErro("Arquivo deve ser uma imagem");
        return;
      }

      setAvatarFile(file);

      const reader = new FileReader();
      reader.onload = (e) => setAvatarPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleCertificacaoChange = (index, value) => {
    const novas = [...form.certificacoes];
    novas[index] = value;
    setForm((prev) => ({ ...prev, certificacoes: novas }));
  };

  const adicionarCertificacao = () => {
    setForm((prev) => ({
      ...prev,
      certificacoes: [...prev.certificacoes, ""],
    }));
  };

  const removerCertificacao = (index) => {
    if (form.certificacoes.length > 1) {
      setForm((prev) => ({
        ...prev,
        certificacoes: prev.certificacoes.filter((_, i) => i !== index),
      }));
    }
  };

  const handleDisponibilidadeChange = (dia, index, campo, valor) => {
    const nova = { ...form.disponibilidade };
    if (!nova[dia][index]) nova[dia][index] = { inicio: "", fim: "" };
    nova[dia][index][campo] = valor;
    setForm((prev) => ({ ...prev, disponibilidade: nova }));
  };

  const adicionarHorario = (dia) => {
    const nova = { ...form.disponibilidade };
    nova[dia].push({ inicio: "", fim: "" });
    setForm((prev) => ({ ...prev, disponibilidade: nova }));
  };

  const removerHorario = (dia, index) => {
    const nova = { ...form.disponibilidade };
    nova[dia] = nova[dia].filter((_, i) => i !== index);
    setForm((prev) => ({ ...prev, disponibilidade: nova }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.especialidades.length === 0) {
      setErro("Selecione pelo menos uma especialidade.");
      return;
    }

    setCarregando(true);
    setErro("");
    setSucesso("");

    try {
      const token = localStorage.getItem("token");

      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);

        const uploadResponse = await fetch(
          API_URL + "/api/users/upload-avatar",
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          },
        );

        if (!uploadResponse.ok) {
          setErro("Erro ao fazer upload da foto");
          setCarregando(false);
          return;
        }
      }

      const url = isEdicao
        ? `${API_URL}/api/adestradores/${adestradorId}`
        : API_URL + "/api/adestradores";

      const response = await fetch(url, {
        method: isEdicao ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          certificacoes: form.certificacoes.filter((cert) => cert.trim()),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSucesso(isEdicao ? "Perfil atualizado!" : "Perfil criado!");

        if (!isEdicao) {
          setIsEdicao(true);
          setAdestradorId(data.adestrador._id);
        }
      } else {
        setErro(data.erro || "Erro ao salvar");
      }
    } catch {
      setErro("Erro de comunicação");
    } finally {
      setCarregando(false);
    }
  };

  if (carregandoDados) {
    return (
      <div className="form-perfil-container">
        <div style={{ textAlign: "center", padding: "50px" }}>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="form-perfil-container">
      <h2>{isEdicao ? "Editar Perfil" : "Criar Perfil"}</h2>

      <form onSubmit={handleSubmit} className="form-perfil">
        {/* Foto do Perfil */}
        <fieldset>
          <legend>Foto do Perfil</legend>
          <div style={{ textAlign: "center", marginBottom: "20px" }}>
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Preview"
                style={{
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "3px solid #00BFA5",
                  marginBottom: "15px",
                }}
              />
            ) : (
              <div
                style={{
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  backgroundColor: "#f0f0f0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 15px",
                  border: "2px dashed #ccc",
                  fontSize: "14px",
                  color: "#666",
                }}
              >
                Sem foto
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ marginBottom: "10px" }}
            />
            <p style={{ fontSize: "12px", color: "#666", margin: "5px 0" }}>
              Máximo 5MB - JPG, PNG, GIF
            </p>
          </div>
        </fieldset>

        <fieldset>
          <legend>Especialidades *</legend>
          <div className="especialidades-grid">
            {especialidadesOpcoes.map((esp) => (
              <label key={esp.value} className="checkbox-label">
                <input
                  type="checkbox"
                  name="especialidades"
                  value={esp.value}
                  checked={form.especialidades.includes(esp.value)}
                  onChange={handleChange}
                />
                {esp.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label>
          Anos de Experiência *:
          <input
            type="number"
            name="experiencia"
            value={form.experiencia}
            onChange={handleChange}
            min="0"
            required
          />
        </label>

        <fieldset>
          <legend>Certificações</legend>
          {form.certificacoes.map((cert, index) => (
            <div key={index} className="certificacao-item">
              <input
                type="text"
                placeholder="Ex: Certificado IBRAC"
                value={cert}
                onChange={(e) =>
                  handleCertificacaoChange(index, e.target.value)
                }
              />
              {form.certificacoes.length > 1 && (
                <button
                  type="button"
                  onClick={() => removerCertificacao(index)}
                  className="btn-remover"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={adicionarCertificacao}
            className="btn-adicionar"
          >
            + Adicionar Certificação
          </button>
        </fieldset>

        <label>
          Descrição *:
          <textarea
            name="descricao"
            value={form.descricao}
            onChange={handleChange}
            rows={4}
            placeholder="Descreva sua experiência..."
            required
          />
        </label>

        <label>
          Preço por hora (R$) *:
          <input
            type="number"
            name="preco_por_hora"
            value={form.preco_por_hora}
            onChange={handleChange}
            min="1"
            step="0.01"
            required
          />
        </label>

        <label>
          Raio de atendimento (km):
          <input
            type="number"
            name="raio_atendimento"
            value={form.raio_atendimento}
            onChange={handleChange}
            min="1"
            max="100"
          />
        </label>

        <fieldset>
          <legend>Disponibilidade</legend>
          {diasSemana.map((dia) => (
            <div key={dia} className="dia-disponibilidade">
              <h4>{dia.charAt(0).toUpperCase() + dia.slice(1)}</h4>
              {form.disponibilidade[dia].map((horario, index) => (
                <div key={index} className="horario-item">
                  <input
                    type="time"
                    value={horario.inicio}
                    onChange={(e) =>
                      handleDisponibilidadeChange(
                        dia,
                        index,
                        "inicio",
                        e.target.value,
                      )
                    }
                  />
                  <span>às</span>
                  <input
                    type="time"
                    value={horario.fim}
                    onChange={(e) =>
                      handleDisponibilidadeChange(
                        dia,
                        index,
                        "fim",
                        e.target.value,
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() => removerHorario(dia, index)}
                    className="btn-remover-horario"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => adicionarHorario(dia)}
                className="btn-adicionar-horario"
              >
                + Horário
              </button>
            </div>
          ))}
        </fieldset>

        {erro && <div className="erro-message">{erro}</div>}
        {sucesso && <div className="sucesso-message">{sucesso}</div>}

        <button
          type="submit"
          className="btn-criar-perfil"
          disabled={carregando}
        >
          {carregando ? "Salvando..." : isEdicao ? "Salvar" : "Criar"}
        </button>
      </form>
    </div>
  );
};

export default CriarPerfil;
