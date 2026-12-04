import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCamera, FaSave, FaArrowLeft } from "react-icons/fa";
import "./EditarPerfil.css";

const EditarPerfil = () => {
  const navigate = useNavigate();
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [previewAvatar, setPreviewAvatar] = useState(null);
  
  const [dadosPerfil, setDadosPerfil] = useState({
    nome: "",
    email: "",
    telefone: "",
    endereco: {
      rua: "",
      numero: "",
      bairro: "",
      cidade: "",
      cep: ""
    },
    avatar: ""
  });

  useEffect(() => {
    carregarPerfil();
  }, []);

  const carregarPerfil = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/users/perfil", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setDadosPerfil({
          nome: data.user.nome || "",
          email: data.user.email || "",
          telefone: data.user.telefone || "",
          endereco: data.user.endereco || {
            rua: "",
            numero: "",
            bairro: "",
            cidade: "",
            cep: ""
          },
          avatar: data.user.avatar || ""
        });
        setPreviewAvatar(data.user.avatar);
      } else {
        setErro("Erro ao carregar perfil");
      }
    } catch (error) {
      setErro("Erro ao conectar com o servidor");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith("endereco.")) {
      const campoEndereco = name.split(".")[1];
      setDadosPerfil(prev => ({
        ...prev,
        endereco: {
          ...prev.endereco,
          [campoEndereco]: value
        }
      }));
    } else {
      setDadosPerfil(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErro("Imagem muito grande. Máximo 5MB.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErro("Apenas imagens são permitidas");
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/users/upload-avatar", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        setPreviewAvatar(data.avatar);
        setDadosPerfil(prev => ({ ...prev, avatar: data.avatar }));
        setSucesso("Avatar atualizado com sucesso!");
        
        // Disparar evento para atualizar o painel
        window.dispatchEvent(new Event('avatarUpdated'));
        
        setTimeout(() => setSucesso(""), 3000);
      } else {
        setErro("Erro ao fazer upload do avatar");
      }
    } catch (error) {
      setErro("Erro ao enviar imagem");
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    setSalvando(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL + "/api/users/atualizar-perfil", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: dadosPerfil.nome,
          telefone: dadosPerfil.telefone,
          endereco: dadosPerfil.endereco
        })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("nomeUsuario", data.user.nome);
        setSucesso("Perfil atualizado com sucesso!");
        setTimeout(() => {
          navigate("/painel");
        }, 2000);
      } else {
        const data = await response.json();
        setErro(data.erro || "Erro ao atualizar perfil");
      }
    } catch (error) {
      setErro("Erro ao conectar com o servidor");
      console.error(error);
    } finally {
      setSalvando(false);
    }
  };

  if (carregando) {
    return (
      <div className="loading-container">
        <p>Carregando perfil...</p>
      </div>
    );
  }

  return (
    <div className="editar-perfil-container">
      <div className="editar-perfil-header">
        <button onClick={() => navigate("/painel")} className="btn-voltar">
          <FaArrowLeft /> Voltar
        </button>
        <h1><FaUser /> Editar Perfil</h1>
        <p>Atualize suas informações pessoais</p>
      </div>

      {erro && (
        <div className="alerta alerta-erro">
          ❌ {erro}
        </div>
      )}

      {sucesso && (
        <div className="alerta alerta-sucesso">
          ✓ {sucesso}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-editar-perfil">
        {/* Avatar */}
        <div className="avatar-section">
          <div className="avatar-preview">
            {previewAvatar ? (
              <img src={`${API_URL}${previewAvatar}`} alt="Avatar" />
            ) : (
              <FaUser size={60} />
            )}
            <label htmlFor="avatar-upload" className="avatar-upload-btn">
              <FaCamera />
              <input
                type="file"
                id="avatar-upload"
                accept="image/*"
                onChange={handleAvatarChange}
                style={{ display: "none" }}
              />
            </label>
          </div>
          <p className="avatar-hint">Clique no ícone para alterar a foto</p>
        </div>

        {/* Informações Básicas */}
        <div className="form-section">
          <h3>Informações Básicas</h3>
          
          <div className="form-group">
            <label htmlFor="nome">
              <FaUser /> Nome Completo *
            </label>
            <input
              type="text"
              id="nome"
              name="nome"
              value={dadosPerfil.nome}
              onChange={handleChange}
              required
              placeholder="Seu nome completo"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">
              <FaEnvelope /> E-mail (não editável)
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={dadosPerfil.email}
              disabled
              className="input-disabled"
            />
          </div>

          <div className="form-group">
            <label htmlFor="telefone">
              <FaPhone /> Telefone *
            </label>
            <input
              type="tel"
              id="telefone"
              name="telefone"
              value={dadosPerfil.telefone}
              onChange={handleChange}
              required
              placeholder="(00) 00000-0000"
            />
          </div>
        </div>

        {/* Endereço */}
        <div className="form-section">
          <h3><FaMapMarkerAlt /> Endereço</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="cep">CEP</label>
              <input
                type="text"
                id="cep"
                name="endereco.cep"
                value={dadosPerfil.endereco.cep}
                onChange={handleChange}
                placeholder="00000-000"
                maxLength="9"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="cidade">Cidade</label>
              <input
                type="text"
                id="cidade"
                name="endereco.cidade"
                value={dadosPerfil.endereco.cidade}
                onChange={handleChange}
                placeholder="Sua cidade"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="rua">Rua</label>
            <input
              type="text"
              id="rua"
              name="endereco.rua"
              value={dadosPerfil.endereco.rua}
              onChange={handleChange}
              placeholder="Nome da rua"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="numero">Número</label>
              <input
                type="text"
                id="numero"
                name="endereco.numero"
                value={dadosPerfil.endereco.numero}
                onChange={handleChange}
                placeholder="Nº"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="bairro">Bairro</label>
              <input
                type="text"
                id="bairro"
                name="endereco.bairro"
                value={dadosPerfil.endereco.bairro}
                onChange={handleChange}
                placeholder="Bairro"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate("/painel")}
            className="btn-cancelar"
            disabled={salvando}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn-salvar"
            disabled={salvando}
          >
            <FaSave /> {salvando ? "Salvando..." : "Salvar Alterações"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditarPerfil;