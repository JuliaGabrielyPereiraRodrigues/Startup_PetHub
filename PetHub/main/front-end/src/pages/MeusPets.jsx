import { API_URL } from "../services/api";
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FaDog,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSyringe,
  FaExclamationTriangle,
  FaCheckCircle,
} from "react-icons/fa";
import "./MeusPets.css";

const MeusPets = () => {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [editando, setEditando] = useState(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [modalVacinaAberto, setModalVacinaAberto] = useState(false);
  const [petSelecionado, setPetSelecionado] = useState(null);
  const [editandoVacina, setEditandoVacina] = useState(null);
  const [alertasVacinas, setAlertasVacinas] = useState([]);
  const [formData, setFormData] = useState({
    nome: "",
    tipo: "Cachorro",
    raca: "",
    idade: "",
    peso: "",
    foto: "",
    fotoArquivo: null,
  });
  const [formVacina, setFormVacina] = useState({
    nome: "",
    dataAplicacao: "",
    proximaDose: "",
    lote: "",
    veterinario: "",
    observacoes: "",
    comprovante: "",
  });

  const carregarPets = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_URL}/api/pets?dono=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setPets(data);
      } else {
        setErro("Erro ao carregar pets");
      }
    } catch (error) {
      setErro("Erro ao conectar com o servidor");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  }, [navigate]);

  const carregarAlertasVacinas = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/pets/alertas-vacinas", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setAlertasVacinas(data);
      }
    } catch (error) {
      console.error("Erro ao carregar alertas:", error);
    }
  }, []);

  useEffect(() => {
    carregarPets();
    carregarAlertasVacinas();
  }, [carregarPets, carregarAlertasVacinas]);

  const abrirModal = (pet = null) => {
    if (pet) {
      setEditando(pet._id);
      setFormData({
        nome: pet.nome || "",
        tipo: pet.tipo || "Cachorro",
        raca: pet.raca || "",
        idade: pet.idade || "",
        peso: pet.peso || "",
        foto: pet.foto || "",
        fotoArquivo: null,
      });
    } else {
      setEditando(null);
      setFormData({
        nome: "",
        tipo: "Cachorro",
        raca: "",
        idade: "",
        peso: "",
        foto: "",
        fotoArquivo: null,
      });
    }
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditando(null);
    setFormData({
      nome: "",
      tipo: "Cachorro",
      raca: "",
      idade: "",
      peso: "",
      foto: "",
      fotoArquivo: null,
    });
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setFormData((prev) => ({ ...prev, fotoArquivo: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const salvarPet = async (e) => {
    e.preventDefault();
    setErro("");

    try {
      const token = localStorage.getItem("token");
      const url = editando
        ? `${API_URL}/api/pets/${editando}`
        : API_URL + "/api/pets";
      const method = editando ? "PUT" : "POST";

      const form = new FormData();
      form.append("nome", formData.nome);
      form.append("tipo", formData.tipo);
      form.append("raca", formData.raca);
      form.append("idade", formData.idade);
      form.append("peso", formData.peso);
      if (formData.fotoArquivo) {
        form.append("foto", formData.fotoArquivo);
      } else if (formData.foto) {
        form.append("foto", formData.foto);
      }

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: form,
      });

      if (response.ok) {
        alert(editando ? "Pet atualizado com sucesso!" : "Pet cadastrado com sucesso!");
        fecharModal();
        carregarPets();
      } else {
        const data = await response.json();
        setErro(data.erro || "Erro ao salvar pet");
      }
    } catch (error) {
      setErro("Erro ao salvar pet");
      console.error(error);
    }
  };

  const removerPet = async (petId) => {
    if (!confirm("Tem certeza que deseja remover este pet?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/api/pets/${petId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setPets(pets.filter((p) => p._id !== petId));
        alert("Pet removido com sucesso!");
      } else {
        alert("Erro ao remover pet");
      }
    } catch (error) {
      alert("Erro ao remover pet");
      console.error(error);
    }
  };

  const abrirModalVacina = (pet, vacina = null) => {
    setPetSelecionado(pet);
    if (vacina) {
      setEditandoVacina(vacina._id);
      setFormVacina({
        nome: vacina.nome || "",
        dataAplicacao: vacina.dataAplicacao ? vacina.dataAplicacao.split("T")[0] : "",
        proximaDose: vacina.proximaDose ? vacina.proximaDose.split("T")[0] : "",
        lote: vacina.lote || "",
        veterinario: vacina.veterinario || "",
        observacoes: vacina.observacoes || "",
        comprovante: vacina.comprovante || "",
      });
    } else {
      setEditandoVacina(null);
      setFormVacina({
        nome: "",
        dataAplicacao: "",
        proximaDose: "",
        lote: "",
        veterinario: "",
        observacoes: "",
        comprovante: "",
      });
    }
    setModalVacinaAberto(true);
  };

  const fecharModalVacina = () => {
    setModalVacinaAberto(false);
    setPetSelecionado(null);
    setEditandoVacina(null);
    setFormVacina({
      nome: "",
      dataAplicacao: "",
      proximaDose: "",
      lote: "",
      veterinario: "",
      observacoes: "",
      comprovante: "",
    });
  };

  const handleChangeVacina = (e) => {
    const { name, value } = e.target;
    setFormVacina((prev) => ({ ...prev, [name]: value }));
  };

  const salvarVacina = async (e) => {
    e.preventDefault();
    setErro("");

    try {
      const token = localStorage.getItem("token");
      const url = editandoVacina
        ? `${API_URL}/api/pets/${petSelecionado._id}/vacinas/${editandoVacina}`
        : `${API_URL}/api/pets/${petSelecionado._id}/vacinas`;
      const method = editandoVacina ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formVacina),
      });

      if (response.ok) {
        alert(editandoVacina ? "Vacina atualizada com sucesso!" : "Vacina adicionada com sucesso!");
        fecharModalVacina();
        carregarPets();
      } else {
        const data = await response.json();
        setErro(data.erro || "Erro ao salvar vacina");
      }
    } catch (error) {
      setErro("Erro ao salvar vacina");
      console.error(error);
    }
  };

  const removerVacina = async (petId, vacinaId) => {
    if (!confirm("Tem certeza que deseja remover esta vacina?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/api/pets/${petId}/vacinas/${vacinaId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        alert("Vacina removida com sucesso!");
        carregarPets();
      } else {
        alert("Erro ao remover vacina");
      }
    } catch (error) {
      alert("Erro ao remover vacina");
      console.error(error);
    }
  };

  if (carregando) {
    return (
      <div className="loading-container">
        <p>Carregando pets...</p>
      </div>
    );
  }

  return (
    <div className="meus-pets-container">
      <div className="meus-pets-header">
        <h1>
          <FaDog /> Meus Pets
        </h1>
        <button onClick={() => abrirModal()} className="btn-adicionar-pet">
          <FaPlus /> Cadastrar Pet
        </button>
      </div>

      {erro && <div className="alerta alerta-erro">❌ {erro}</div>}

      {/* Alertas de Vacinas */}
      {alertasVacinas.length > 0 && (
        <div className="alertas-vacinas-container">
          <h3>
            <FaExclamationTriangle /> Alertas de Vacinas
          </h3>
          <div className="alertas-lista">
            {alertasVacinas.map((alerta, index) => (
              <div key={index} className="alerta-vacina-card">
                <div className="alerta-icon">
                  <FaSyringe />
                </div>
                <div className="alerta-info">
                  <strong>{alerta.petNome}</strong> - {alerta.vacinaNome}
                  <p>
                    Próxima dose em {alerta.diasRestantes}{" "}
                    {alerta.diasRestantes === 1 ? "dia" : "dias"}
                  </p>
                  <small>
                    {new Date(alerta.proximaDose).toLocaleDateString("pt-BR")}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lista de Pets */}
      {pets.length === 0 ? (
        <div className="sem-pets">
          <FaDog size={80} />
          <h2>Nenhum pet cadastrado</h2>
          <p>Cadastre seu primeiro pet para começar!</p>
          <button onClick={() => abrirModal()} className="btn-cadastrar">
            <FaPlus /> Cadastrar Pet
          </button>
        </div>
      ) : (
        <div className="pets-grid">
          {pets.map((pet) => (
            <div key={pet._id} className="pet-card">
              <div className="pet-foto">
                {pet.foto ? (
                  <img src={pet.foto} alt={pet.nome} />
                ) : (
                  <div className="pet-placeholder">
                    <FaDog size={60} />
                  </div>
                )}
              </div>

              <div className="pet-info">
                <h3>{pet.nome}</h3>
                <p className="pet-raca">{pet.raca || pet.tipo}</p>
                {pet.idade && <p className="pet-idade">{pet.idade} anos</p>}
                {pet.peso && <p className="pet-peso">{pet.peso} kg</p>}
                
                {/* Vacinas */}
                <div className="pet-vacinas-resumo">
                  <button
                    onClick={() => abrirModalVacina(pet)}
                    className="btn-vacinas"
                    title="Gerenciar vacinas"
                  >
                    <FaSyringe /> {pet.vacinas?.length || 0} Vacinas
                  </button>
                </div>
              </div>

              <div className="pet-acoes">
                <button
                  onClick={() => abrirModal(pet)}
                  className="btn-acao btn-editar"
                  title="Editar pet"
                >
                  <FaEdit /> Editar
                </button>
                <button
                  onClick={() => removerPet(pet._id)}
                  className="btn-acao btn-remover"
                  title="Remover pet"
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
            <h2>{editando ? "Editar Pet" : "Cadastrar Pet"}</h2>
            <form onSubmit={salvarPet}>
              <div className="form-group">
                <label>Nome do Pet *</label>
                <input
                  type="text"
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  required
                  placeholder="Ex: Rex"
                />
              </div>

              <div className="form-group">
                <label>Tipo *</label>
                <select name="tipo" value={formData.tipo} onChange={handleChange} required>
                  <option value="Cachorro">Cachorro</option>
                  <option value="Gato">Gato</option>
                  <option value="Pássaro">Pássaro</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div className="form-group">
                <label>Raça</label>
                <input
                  type="text"
                  name="raca"
                  value={formData.raca}
                  onChange={handleChange}
                  placeholder="Ex: Labrador"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Idade (anos)</label>
                  <input
                    type="number"
                    name="idade"
                    value={formData.idade}
                    onChange={handleChange}
                    placeholder="Ex: 3"
                    min="0"
                    step="0.1"
                  />
                </div>

                <div className="form-group">
                  <label>Peso (kg)</label>
                  <input
                    type="number"
                    name="peso"
                    value={formData.peso}
                    onChange={handleChange}
                    placeholder="Ex: 15"
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Foto do Pet</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleChange}
                />
                <small style={{ color: "#999", marginTop: "8px", display: "block" }}>
                  Ou forneça a URL abaixo se preferir
                </small>
                <input
                  type="url"
                  name="foto"
                  value={formData.foto}
                  onChange={handleChange}
                  placeholder="https://exemplo.com/foto.jpg"
                />
              </div>

              <div className="modal-acoes">
                <button type="button" onClick={fecharModal} className="btn-cancelar">
                  Cancelar
                </button>
                <button type="submit" className="btn-salvar">
                  {editando ? "Atualizar" : "Cadastrar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Vacinas */}
      {modalVacinaAberto && petSelecionado && (
        <div className="modal-overlay" onClick={fecharModalVacina}>
          <div className="modal-content modal-vacinas" onClick={(e) => e.stopPropagation()}>
            <h2>
              <FaSyringe /> Vacinas de {petSelecionado.nome}
            </h2>

            {/* Lista de Vacinas */}
            <div className="vacinas-lista">
              {petSelecionado.vacinas && petSelecionado.vacinas.length > 0 ? (
                petSelecionado.vacinas.map((vacina) => (
                  <div key={vacina._id} className="vacina-item">
                    <div className="vacina-info">
                      <h4>{vacina.nome}</h4>
                      <p>
                        <strong>Aplicada em:</strong>{" "}
                        {new Date(vacina.dataAplicacao).toLocaleDateString("pt-BR")}
                      </p>
                      {vacina.proximaDose && (
                        <p>
                          <strong>Próxima dose:</strong>{" "}
                          {new Date(vacina.proximaDose).toLocaleDateString("pt-BR")}
                        </p>
                      )}
                      {vacina.veterinario && <p><strong>Veterinário:</strong> {vacina.veterinario}</p>}
                      {vacina.lote && <p><strong>Lote:</strong> {vacina.lote}</p>}
                      {vacina.observacoes && <p className="observacoes">{vacina.observacoes}</p>}
                    </div>
                    <div className="vacina-acoes">
                      <button
                        onClick={() => abrirModalVacina(petSelecionado, vacina)}
                        className="btn-acao btn-editar-mini"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => removerVacina(petSelecionado._id, vacina._id)}
                        className="btn-acao btn-remover-mini"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="sem-vacinas">Nenhuma vacina cadastrada</p>
              )}
            </div>

            {/* Formulário de Nova Vacina */}
            {!editandoVacina && (
              <div className="adicionar-vacina">
                <h3>
                  <FaPlus /> Adicionar Nova Vacina
                </h3>
                <form onSubmit={salvarVacina}>
                  <div className="form-group">
                    <label>Nome da Vacina *</label>
                    <input
                      type="text"
                      name="nome"
                      value={formVacina.nome}
                      onChange={handleChangeVacina}
                      required
                      placeholder="Ex: V10, Antirrábica"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Data de Aplicação *</label>
                      <input
                        type="date"
                        name="dataAplicacao"
                        value={formVacina.dataAplicacao}
                        onChange={handleChangeVacina}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Próxima Dose</label>
                      <input
                        type="date"
                        name="proximaDose"
                        value={formVacina.proximaDose}
                        onChange={handleChangeVacina}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Lote</label>
                      <input
                        type="text"
                        name="lote"
                        value={formVacina.lote}
                        onChange={handleChangeVacina}
                        placeholder="Ex: 123456"
                      />
                    </div>

                    <div className="form-group">
                      <label>Veterinário</label>
                      <input
                        type="text"
                        name="veterinario"
                        value={formVacina.veterinario}
                        onChange={handleChangeVacina}
                        placeholder="Nome do veterinário"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Observações</label>
                    <textarea
                      name="observacoes"
                      value={formVacina.observacoes}
                      onChange={handleChangeVacina}
                      placeholder="Observações adicionais..."
                      rows="3"
                    />
                  </div>

                  <div className="form-group">
                    <label>Comprovante (URL da foto ou PDF)</label>
                    <input
                      type="url"
                      name="comprovante"
                      value={formVacina.comprovante}
                      onChange={handleChangeVacina}
                      placeholder="https://exemplo.com/comprovante.jpg"
                    />
                    {formVacina.comprovante && (
                      <a
                        href={formVacina.comprovante}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-comprovante"
                      >
                        <FaCheckCircle /> Ver comprovante
                      </a>
                    )}
                  </div>

                  <div className="modal-acoes">
                    <button type="button" onClick={fecharModalVacina} className="btn-cancelar">
                      Fechar
                    </button>
                    <button type="submit" className="btn-salvar">
                      Adicionar Vacina
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Formulário de Edição de Vacina */}
            {editandoVacina && (
              <div className="editar-vacina">
                <h3>
                  <FaEdit /> Editar Vacina
                </h3>
                <form onSubmit={salvarVacina}>
                  <div className="form-group">
                    <label>Nome da Vacina *</label>
                    <input
                      type="text"
                      name="nome"
                      value={formVacina.nome}
                      onChange={handleChangeVacina}
                      required
                      placeholder="Ex: V10, Antirrábica"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Data de Aplicação *</label>
                      <input
                        type="date"
                        name="dataAplicacao"
                        value={formVacina.dataAplicacao}
                        onChange={handleChangeVacina}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Próxima Dose</label>
                      <input
                        type="date"
                        name="proximaDose"
                        value={formVacina.proximaDose}
                        onChange={handleChangeVacina}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Lote</label>
                      <input
                        type="text"
                        name="lote"
                        value={formVacina.lote}
                        onChange={handleChangeVacina}
                        placeholder="Ex: 123456"
                      />
                    </div>

                    <div className="form-group">
                      <label>Veterinário</label>
                      <input
                        type="text"
                        name="veterinario"
                        value={formVacina.veterinario}
                        onChange={handleChangeVacina}
                        placeholder="Nome do veterinário"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Observações</label>
                    <textarea
                      name="observacoes"
                      value={formVacina.observacoes}
                      onChange={handleChangeVacina}
                      placeholder="Observações adicionais..."
                      rows="3"
                    />
                  </div>

                  <div className="form-group">
                    <label>Comprovante (URL da foto ou PDF)</label>
                    <input
                      type="url"
                      name="comprovante"
                      value={formVacina.comprovante}
                      onChange={handleChangeVacina}
                      placeholder="https://exemplo.com/comprovante.jpg"
                    />
                    {formVacina.comprovante && (
                      <a
                        href={formVacina.comprovante}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-comprovante"
                      >
                        <FaCheckCircle /> Ver comprovante
                      </a>
                    )}
                  </div>

                  <div className="modal-acoes">
                    <button type="button" onClick={fecharModalVacina} className="btn-cancelar">
                      Cancelar
                    </button>
                    <button type="submit" className="btn-salvar">
                      Atualizar Vacina
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MeusPets;