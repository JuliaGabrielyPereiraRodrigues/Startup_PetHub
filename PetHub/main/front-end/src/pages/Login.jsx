import { API_URL } from "../services/api";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const response = await fetch(API_URL + "/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password: senha }),
      });

      const data = await response.json();

      if (response.ok) {
        // Salvando dados no localStorage
        localStorage.setItem("token", data.token);
        localStorage.setItem("nomeUsuario", data.user.nome);
        localStorage.setItem("emailUsuario", data.user.email);
        localStorage.setItem("tipoUsuario", data.user.tipo);
        localStorage.setItem("userId", data.user.id);
        localStorage.setItem("usuarioLogado", JSON.stringify(true));

        // Redireciona para o painel (cliente e parceiro) ou para a home
        const destino = ["cliente", "parceiro"].includes(data.user.tipo)
          ? "/painel"
          : "/";
        window.location.href = destino;
      } else {
        setErro(data.erro || "Erro ao fazer login");
      }
    } catch {
      setErro("Erro na comunicação com o servidor.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2 className="login-title">Entrar</h2>

        <label htmlFor="email" className="login-label">
          Email
        </label>
        <input
          type="email"
          id="email"
          placeholder="Seu email"
          className="login-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={carregando}
        />

        <label htmlFor="senha" className="login-label">
          Senha
        </label>
        <input
          type={mostrarSenha ? "text" : "password"}
          id="senha"
          placeholder="Sua senha"
          className="login-input"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
          disabled={carregando}
        />

        <div style={{ margin: "10px 0", fontSize: "0.9rem" }}>
          <label>
            <input
              type="checkbox"
              checked={mostrarSenha}
              onChange={() => setMostrarSenha(!mostrarSenha)}
              disabled={carregando}
            />
            &nbsp;Mostrar senha
          </label>
        </div>

        <button type="submit" className="login-button" disabled={carregando}>
          {carregando ? "Entrando..." : "Entrar"}
        </button>

        {erro && <div className="erro-mensagem">{erro}</div>}

        <p className="login-textinho">
          Não tem uma conta?{" "}
          <Link to="/registro" className="login-link">
            Registre-se aqui
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
