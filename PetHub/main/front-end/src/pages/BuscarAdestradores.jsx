import { API_URL } from "../services/api";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaStar, FaMapMarkerAlt, FaDollarSign } from "react-icons/fa";
import "./BuscarAdestradores.css";

const BuscarParceiros = () => {
  const [parceiros, setParceiros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [especialidadeFiltro, setEspecialidadeFiltro] = useState("");

  const especialidades = [
    "Todos",
    "Adestramento Básico",
    "Comportamento Agressivo", 
    "Banho e Tosa",
    "Veterinária",
    "Hotel Pet",
    "Passeio"
  ];

  useEffect(() => {
    buscarParceiros();
  }, []);

  const buscarParceiros = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL + "/api/adestradores");
      if (!response.ok) throw new Error("Erro ao buscar parceiros");
      const data = await response.json();
      setParceiros(data);
    } catch (error) {
      console.error("Erro:", error);
    } finally {
      setLoading(false);
    }
  };

  const parceirosFiltrados = parceiros.filter((p) => {
    const matchBusca = 
      p.userId?.nome?.toLowerCase().includes(busca.toLowerCase()) ||
      p.descricao?.toLowerCase().includes(busca.toLowerCase());
    
    const matchEspecialidade = 
      !especialidadeFiltro || 
      especialidadeFiltro === "Todos" ||
      p.especialidades?.some(e => e.includes(especialidadeFiltro.toLowerCase().replace(/ /g, '_')));

    return matchBusca && matchEspecialidade;
  });

  return (
    <div className="buscar-adestradores-container">
      <h1>🐾 Encontre Parceiros PetHub</h1>
      
      <div className="filtros-container">
        <input
          type="text"
          placeholder="Buscar por nome ou serviço..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="input-busca"
        />
        
        <select 
          value={especialidadeFiltro} 
          onChange={(e) => setEspecialidadeFiltro(e.target.value)}
          className="select-filtro"
        >
          {especialidades.map(esp => (
            <option key={esp} value={esp}>{esp}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading">Carregando parceiros...</div>
      ) : (
        <div className="adestradores-grid">
          {parceirosFiltrados.length === 0 ? (
            <p>Nenhum parceiro encontrado.</p>
          ) : (
            parceirosFiltrados.map((parceiro) => (
              <div key={parceiro._id} className="card-adestrador">
                <div className="card-header">
                  <img
                    src={parceiro.userId?.avatar ? `${API_URL}${parceiro.userId.avatar}` : "/api/placeholder/60/60"}
                    alt={parceiro.userId?.nome}
                    className="avatar"
                  />
                  <div className="card-info">
                    <h3>{parceiro.userId?.nome}</h3>
                    <div className="rating">
                      <FaStar className="star-filled" />
                      <span>{(parceiro.avaliacao_media || 5.0).toFixed(1)}</span>
                    </div>
                  </div>
                </div>

                <p className="descricao">{parceiro.descricao?.substring(0, 100)}...</p>

                <div className="especialidades-tags">
                  {parceiro.especialidades?.slice(0, 3).map((esp, idx) => (
                    <span key={idx} className="tag-especialidade">
                      {esp.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>

                <div className="card-footer">
                  <div className="info-item">
                    <FaDollarSign />
                    <span>R$ {parceiro.preco_por_hora}/hora</span>
                  </div>
                  <div className="info-item">
                    <FaMapMarkerAlt />
                    <span>{parceiro.cidade || "São Paulo"}</span>
                  </div>
                </div>

                <Link
                  to={`/parceiro/${parceiro._id}`}
                  className="btn-ver-perfil"
                >
                  Ver Perfil
                </Link>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default BuscarParceiros;
