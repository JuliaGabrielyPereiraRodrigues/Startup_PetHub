import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaDog, FaBars, FaTimes, FaShoppingCart } from "react-icons/fa";
import Notificacoes from "./Notificacoes";
import "./Header.css";

const Header = () => {
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [menuMobile, setMenuMobile] = useState(false);
  const [dropdownAberto, setDropdownAberto] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownAberto(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const nomeUsuario = localStorage.getItem("nomeUsuario");
    const tipoUsuario = localStorage.getItem("tipoUsuario");

    if (token && nomeUsuario) {
      setUsuarioLogado({ nome: nomeUsuario, tipo: tipoUsuario });
    } else {
      setUsuarioLogado(null);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    setUsuarioLogado(null);
    setMenuMobile(false);
    setDropdownAberto(false);
    window.location.href = "/";
  };

  const toggleMenuMobile = () => {
    setMenuMobile(!menuMobile);
  };

  const toggleDropdown = () => {
    setDropdownAberto(!dropdownAberto);
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" onClick={() => setMenuMobile(false)}>
          <div className="logo">
            <FaDog className="logo-icon" />
            <span>PetHub+</span>
          </div>
        </Link>

        <nav className={`nav ${menuMobile ? "nav-mobile-open" : ""}`}>
          <Link
            to="/"
            className="nav-link"
            onClick={() => setMenuMobile(false)}
          >
            Início
          </Link>
          <Link
            to="/produtos"
            className="nav-link"
            onClick={() => setMenuMobile(false)}
          >
            Produtos
          </Link>
          <Link
            to="/servicos"
            className="nav-link"
            onClick={() => setMenuMobile(false)}
          >
            Serviços
          </Link>

          {usuarioLogado ? (
            <div
              className={`user-menu ${dropdownAberto ? "active" : ""}`}
              ref={dropdownRef}
            >
              <div className="user-info" onClick={toggleDropdown}>
                <FaUser className="user-icon" />
                <span>Olá, {usuarioLogado.nome}</span>
              </div>

              <div className="dropdown-menu">
                <Link
                  to="/painel"
                  className="dropdown-link"
                  onClick={() => {
                    setMenuMobile(false);
                    setDropdownAberto(false);
                  }}
                >
                  Meu Painel
                </Link>
                <Link
                  to="/editar-perfil"
                  className="dropdown-link"
                  onClick={() => {
                    setMenuMobile(false);
                    setDropdownAberto(false);
                  }}
                >
                  Editar Perfil
                </Link>
                {usuarioLogado.tipo !== "parceiro" && (
                  <Link
                    to="/carrinho"
                    className="dropdown-link"
                    onClick={() => {
                      setMenuMobile(false);
                      setDropdownAberto(false);
                    }}
                  >
                    <FaShoppingCart /> Meu Carrinho
                  </Link>
                )}
                <Link
                  to="/meus-agendamentos"
                  className="dropdown-link"
                  onClick={() => {
                    setMenuMobile(false);
                    setDropdownAberto(false);
                  }}
                >
                  Meus Agendamentos
                </Link>
                {usuarioLogado.tipo === "parceiro" && (
                  <Link
                    to="/criar-perfil"
                    className="dropdown-link"
                    onClick={() => {
                      setMenuMobile(false);
                      setDropdownAberto(false);
                    }}
                  >
                    Perfil Profissional
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="dropdown-link logout-btn"
                >
                  Sair
                </button>
              </div>
            </div>
          ) : (
            <div className="auth-links">
              <Link
                to="/login"
                className="btn-primary-header"
                onClick={() => setMenuMobile(false)}
              >
                <span>Entrar</span>
              </Link>
            </div>
          )}

          {usuarioLogado && (
            <div className="notificacoes-container">
              <Notificacoes />
            </div>
          )}
        </nav>

        <button
          className="menu-mobile-toggle"
          onClick={toggleMenuMobile}
          aria-label="Toggle menu"
        >
          {menuMobile ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </header>
  );
};

export default Header;