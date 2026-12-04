import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTicketAlt,
  FaPlus,
  FaEdit,
  FaTrash,
  FaPercent,
  FaDollarSign,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import "./GerenciarCupons.css";

const GerenciarCupons = () => {
  const navigate = useNavigate();
  const [cupons, setCupons] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  
  const [formData, setFormData] = useState({
    codigo: "",
    descricao: "",
    tipo: "porcentagem",
    valor: "",
    valorMinimo: "0",
    descontoMaximo: "",
    limiteUsos: "100",
    dataValidade: "",
    ativo: true,
  });

  const tipoUsuario = localStorage.getItem("tipoUsuario");

  useEffect(() => {
    if (tipoUsuario !== "parceiro") {
      navigate("/acesso-negado");
      return;
    }
    carregarCupons();
  }, [tipoUsuario, navigate]);

  const carregarCupons = async () => {
    try {
      const token = localStorage.getItem("token");
      console.log("🎫 Carregando cupons do parceiro...");
      
      const response = await fetch(API_URL + "/api/cupons/meus", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("🎫 Cupons carregados:", data);
        setCupons(data);
      } else {
        const errorText = await response.text();
        console.error("❌ Erro ao carregar cupons:", errorText);
        setErro("Erro ao carregar cupons");
      }
    } catch (error) {
      console.error("❌ Erro ao conectar:", error);
      setErro("Erro ao conectar com o servidor");
    } finally {
      setCarregando(false);
    }
  };

  const abrirModal = (cupom = null) => {
    if (cupom) {
      setEditando(cupom._id);
      setFormData({
        codigo: cupom.codigo || "",
        descricao: cupom.descricao || "",
        tipo: cupom.tipo || "porcentagem",
        valor: cupom.valor || "",
        valorMinimo: cupom.valorMinimo || "0",
        descontoMaximo: cupom.descontoMaximo || "",
        limiteUsos: cupom.limiteUsos || "100",
        dataValidade: cupom.dataValidade ? cupom.dataValidade.split("T")[0] : "",
        ativo: cupom.ativo !== undefined ? cupom.ativo : true,
      });
    } else {
      setEditando(null);
      setFormData({
        codigo: "",
        descricao: "",
        tipo: "porcentagem",
        valor: "",
        valorMinimo: "0",
        descontoMaximo: "",
        limiteUsos: "100",
        dataValidade: "",
        ativo: true,
      });
    }
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditando(null);
    setErro("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const salvarCupom = async (e) => {
    e.preventDefault();
    setErro("");

    try {
      const token = localStorage.getItem("token");
      const url = editando
        ? `${API_URL}/api/cupons/${editando}`
        : API_URL + "/api/cupons/criar";
      const method = editando ? "PUT" : "POST";

      console.log("🎫 Salvando cupom:", { url, method, formData });

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      console.log("🎫 Resposta do servidor:", data);

      if (response.ok) {
        alert(
          editando
            ? "Cupom atualizado com sucesso!"
            : "Cupom criado com sucesso!"
        );
        fecharModal();
        carregarCupons();
      } else {
        console.error("❌ Erro ao salvar:", data);
        setErro(data.erro || "Erro ao salvar cupom");
      }
    } catch (error) {
      console.error("❌ Erro ao salvar cupom:", error);
      setErro("Erro ao salvar cupom");
    }
  };

  const removerCupom = async (cupomId) => {
    if (!confirm("Tem certeza que deseja remover este cupom?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/api/cupons/${cupomId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        setCupons(cupons.filter((c) => c._id !== cupomId));
        alert("Cupom removido com sucesso!");
      } else {
        alert("Erro ao remover cupom");
      }
    } catch (error) {
      alert("Erro ao remover cupom");
      console.error(error);
    }
  };

  const toggleAtivo = async (cupomId, ativo) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/api/cupons/${cupomId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ativo: !ativo }),
        }
      );

      if (response.ok) {
        carregarCupons();
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (carregando) {
    return (
      <div className="loading-container">
        <p>Carregando cupons...</p>
      </div>
    );
  }

  return (
    <div className="gerenciar-cupons-container">
      <div className="cupons-header">
        <h1>
          <FaTicketAlt /> Gerenciar Cupons de Desconto
        </h1>
        <button onClick={() => abrirModal()} className="btn-criar-cupom">
          <FaPlus /> Criar Novo Cupom
        </button>
      </div>

      {erro && <div className="alerta alerta-erro">❌ {erro}</div>}

      {cupons.length === 0 ? (
        <div className="sem-cupons">
          <FaTicketAlt size={80} />
          <h2>Nenhum cupom cadastrado</h2>
          <p>Crie cupons de desconto para atrair mais clientes!</p>
          <button onClick={() => abrirModal()} className="btn-criar">
            <FaPlus /> Criar Primeiro Cupom
          </button>
        </div>
      ) : (
        <div className="cupons-grid">
          {cupons.map((cupom) => (
            <div
              key={cupom._id}
              className={`cupom-card ${!cupom.ativo ? "inativo" : ""}`}
            >
              <div className="cupom-header">
                <div className="cupom-codigo">
                  <FaTicketAlt />
                  <h3>{cupom.codigo}</h3>
                </div>
                <div className="cupom-status">
                  {cupom.ativo ? (
                    <span className="badge-ativo">
                      <FaCheckCircle /> Ativo
                    </span>
                  ) : (
                    <span className="badge-inativo">
                      <FaTimesCircle /> Inativo
                    </span>
                  )}
                </div>
              </div>

              <p className="cupom-descricao">{cupom.descricao}</p>

              <div className="cupom-detalhes">
                <div className="detalhe-item">
                  {cupom.tipo === "porcentagem" ? (
                    <>
                      <FaPercent />
                      <span>{cupom.valor}% de desconto</span>
                    </>
                  ) : (
                    <>
                      <FaDollarSign />
                      <span>R$ {cupom.valor.toFixed(2)} de desconto</span>
                    </>
                  )}
                </div>

                <div className="detalhe-item">
                  <FaCalendarAlt />
                  <span>
                    Válido até {new Date(cupom.dataValidade).toLocaleDateString("pt-BR")}
                  </span>
                </div>

                {cupom.valorMinimo > 0 && (
                  <div className="detalhe-item">
                    <FaDollarSign />
                    <span>
                      Compra mínima: R$ {cupom.valorMinimo.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="detalhe-item">
                  <span className="usos">
                    Usos: {cupom.usos || 0}/{cupom.limiteUsos}
                  </span>
                </div>
              </div>

              <div className="cupom-acoes">
                <button
                  onClick={() => toggleAtivo(cupom._id, cupom.ativo)}
                  className={`btn-toggle ${cupom.ativo ? "btn-desativar" : "btn-ativar"}`}
                  title={cupom.ativo ? "Desativar" : "Ativar"}
                >
                  {cupom.ativo ? <FaTimesCircle /> : <FaCheckCircle />}
                  {cupom.ativo ? "Desativar" : "Ativar"}
                </button>
                <button
                  onClick={() => abrirModal(cupom)}
                  className="btn-acao btn-editar"
                  title="Editar cupom"
                >
                  <FaEdit /> Editar
                </button>
                <button
                  onClick={() => removerCupom(cupom._id)}
                  className="btn-acao btn-remover"
                  title="Remover cupom"
                >
                  <FaTrash /> Remover
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Cadastro/Edição */}
      {modalAberto && (
        <div className="modal-overlay" onClick={fecharModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editando ? "Editar Cupom" : "Criar Novo Cupom"}</h2>
            <form onSubmit={salvarCupom}>
              <div className="form-group">
                <label>Código do Cupom *</label>
                <input
                  type="text"
                  name="codigo"
                  value={formData.codigo}
                  onChange={handleChange}
                  required
                  placeholder="Ex: PRIMEIRACOMPRA"
                  style={{ textTransform: "uppercase" }}
                />
              </div>

              <div className="form-group">
                <label>Descrição *</label>
                <input
                  type="text"
                  name="descricao"
                  value={formData.descricao}
                  onChange={handleChange}
                  required
                  placeholder="Ex: 10% de desconto na primeira compra"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Tipo de Desconto *</label>
                  <select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleChange}
                    required
                  >
                    <option value="porcentagem">Porcentagem (%)</option>
                    <option value="valor">Valor Fixo (R$)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>
                    Valor *{" "}
                    {formData.tipo === "porcentagem" ? "(em %)" : "(em R$)"}
                  </label>
                  <input
                    type="number"
                    name="valor"
                    value={formData.valor}
                    onChange={handleChange}
                    required
                    min="0"
                    step={formData.tipo === "porcentagem" ? "1" : "0.01"}
                    placeholder={formData.tipo === "porcentagem" ? "10" : "50.00"}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Valor Mínimo da Compra (R$)</label>
                  <input
                    type="number"
                    name="valorMinimo"
                    value={formData.valorMinimo}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                {formData.tipo === "porcentagem" && (
                  <div className="form-group">
                    <label>Desconto Máximo (R$)</label>
                    <input
                      type="number"
                      name="descontoMaximo"
                      value={formData.descontoMaximo}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder="Opcional"
                    />
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Limite de Usos *</label>
                  <input
                    type="number"
                    name="limiteUsos"
                    value={formData.limiteUsos}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="100"
                  />
                </div>

                <div className="form-group">
                  <label>Data de Validade *</label>
                  <input
                    type="date"
                    name="dataValidade"
                    value={formData.dataValidade}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group-checkbox">
                <label>
                  <input
                    type="checkbox"
                    name="ativo"
                    checked={formData.ativo}
                    onChange={handleChange}
                  />
                  <span>Cupom ativo</span>
                </label>
              </div>

              <div className="modal-acoes">
                <button type="button" onClick={fecharModal} className="btn-cancelar">
                  Cancelar
                </button>
                <button type="submit" className="btn-salvar">
                  {editando ? "Atualizar" : "Criar Cupom"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GerenciarCupons;
