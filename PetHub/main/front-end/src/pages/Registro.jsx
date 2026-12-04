import { API_URL } from "../services/api";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Registro.css";

const Registro = () => {
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    password: "",
    confirmarSenha: "",
    telefone: "",
    tipo: "",
    endereco: {
      rua: "",
      numero: "",
      bairro: "",
      cidade: "",
      cep: "",
    },
  });

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("endereco.")) {
      const field = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        endereco: {
          ...prev.endereco,
          [field]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (formData.password !== formData.confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    if (!formData.tipo) {
      setErro("Selecione o tipo de usuário.");
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch(API_URL + "/api/users/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: formData.nome,
          email: formData.email,
          password: formData.password,
          telefone: formData.telefone,
          endereco: formData.endereco,
          tipo: formData.tipo,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSucesso("Usuário registrado com sucesso!");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setErro(data.erro || "Erro ao tentar registrar.");
      }
    } catch {
      setErro("Erro na comunicação com o servidor.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="registro-container">
      <form className="registro-form" onSubmit={handleSubmit}>
        <h2 className="registro-title">Criar Conta</h2>

        <label className="registro-label">Tipo de Usuário *</label>
        <select
          name="tipo"
          value={formData.tipo}
          onChange={handleChange}
          className="registro-input"
          required
          disabled={carregando}
        >
          <option value="">Selecione...</option>
          <option value="cliente">Cliente (Dono de Pet)</option>
          <option value="parceiro">Parceiro (Produtos e Serviços)</option>
        </select>

        <label className="registro-label">Nome Completo *</label>
        <input
          type="text"
          name="nome"
          placeholder="Seu nome completo"
          className="registro-input"
          value={formData.nome}
          onChange={handleChange}
          required
          disabled={carregando}
        />

        <label className="registro-label">Email *</label>
        <input
          type="email"
          name="email"
          placeholder="Seu email"
          className="registro-input"
          value={formData.email}
          onChange={handleChange}
          required
          disabled={carregando}
        />

        <label className="registro-label">Telefone *</label>
        <input
          type="tel"
          name="telefone"
          placeholder="(11) 99999-9999"
          className="registro-input"
          value={formData.telefone}
          onChange={handleChange}
          required
          disabled={carregando}
        />

        <fieldset className="endereco-fieldset">
          <legend>Endereço</legend>

          <div className="endereco-row">
            <input
              type="text"
              name="endereco.rua"
              placeholder="Rua"
              value={formData.endereco.rua}
              onChange={handleChange}
              className="registro-input"
            />
            <input
              type="text"
              name="endereco.numero"
              placeholder="Número"
              value={formData.endereco.numero}
              onChange={handleChange}
              className="registro-input endereco-numero"
            />
          </div>

          <input
            type="text"
            name="endereco.bairro"
            placeholder="Bairro"
            value={formData.endereco.bairro}
            onChange={handleChange}
            className="registro-input"
          />

          <div className="endereco-row">
            <input
              type="text"
              name="endereco.cidade"
              placeholder="Cidade"
              value={formData.endereco.cidade}
              onChange={handleChange}
              className="registro-input"
              required
            />
            <input
              type="text"
              name="endereco.cep"
              placeholder="CEP"
              value={formData.endereco.cep}
              onChange={handleChange}
              className="registro-input endereco-cep"
            />
          </div>
        </fieldset>

        <label className="registro-label">Senha *</label>
        <input
          type={mostrarSenha ? "text" : "password"}
          name="password"
          placeholder="Sua senha"
          className="registro-input"
          value={formData.password}
          onChange={handleChange}
          required
          disabled={carregando}
        />

        <label className="registro-label">Confirmar Senha *</label>
        <input
          type={mostrarSenha ? "text" : "password"}
          name="confirmarSenha"
          placeholder="Confirme sua senha"
          className="registro-input"
          value={formData.confirmarSenha}
          onChange={handleChange}
          required
          disabled={carregando}
        />

        <div className="mostrar-senha">
          <label>
            <input
              type="checkbox"
              checked={mostrarSenha}
              onChange={() => setMostrarSenha(!mostrarSenha)}
              disabled={carregando}
            />
            Mostrar senha
          </label>
        </div>

        <button type="submit" className="registro-button" disabled={carregando}>
          {carregando ? "Registrando..." : "Registrar"}
        </button>

        {erro && <div className="erro-mensagem">{erro}</div>}
        {sucesso && <div className="sucesso-mensagem">{sucesso}</div>}

        <p className="registro-textinho">
          Já tem uma conta?{" "}
          <Link to="/login" className="registro-link">
            Faça login aqui
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Registro;
