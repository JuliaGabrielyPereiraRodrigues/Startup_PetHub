import { API_URL } from "../services/api";
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FaStar,
  FaMapMarkerAlt,
  FaDollarSign,
  FaClock,
  FaCertificate,
} from "react-icons/fa";
import "./DetalhesAdestrador.css";

const DetalhesAdestrador = () => {
  const { id } = useParams();

  const [adestrador, setAdestrador] = useState(null);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  const tipoUsuario = localStorage.getItem("tipoUsuario");
  const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

  const getImageUrl = (avatar) => {
    if (!avatar) return "/api/placeholder/60/60";
    if (avatar.startsWith("http")) return avatar;
    return `${API_URL}${avatar}`;
  };

  useEffect(() => {
    const buscarAdestrador = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/adestradores/${id}`,
        );
        if (!response.ok) throw new Error("Adestrador não encontrado");

        const data = await response.json();
        setAdestrador(data);

        const resAvaliacoes = await fetch(
          `${API_URL}/api/avaliacoes/adestrador/${data.userId._id}`,
        );
        const dataAvaliacoes = await resAvaliacoes.json();
        setAvaliacoes(dataAvaliacoes);
      } catch (error) {
        setErro(error.message || "Erro ao carregar dados do adestrador");
      } finally {
        setCarregando(false);
      }
    };

    buscarAdestrador();
  }, [id]);

  if (carregando) return <div className="loading">Carregando...</div>;
  if (erro) return <div className="erro-message">{erro}</div>;
  if (!adestrador)
    return <div className="erro-message">Adestrador não encontrado</div>;

  const especialidadeLabels = {
    obediencia_basica: "Obediência Básica",
    comportamento_agressivo: "Comportamento Agressivo",
    ansiedade_separacao: "Ansiedade de Separação",
    socializacao: "Socialização",
    treinamento_avancado: "Treinamento Avançado",
    filhotes: "Filhotes",
    caes_idosos: "Cães Idosos",
    problemas_comportamentais: "Problemas Comportamentais",
  };

  return (
    <div className="detalhes-adestrador">
      {/* Header do Perfil */}
      <div className="perfil-header">
        <div className="avatar-container">
          <img
            src={getImageUrl(adestrador.userId?.avatar)}
            alt={adestrador.userId?.nome}
            className="avatar-grande"
          />
        </div>

        <div className="info-principal">
          <h1>{adestrador.userId?.nome}</h1>
          <div className="rating-principal">
            <FaStar className="star-filled" />
            <span className="nota">
              {adestrador.avaliacao_media?.toFixed(1) || "5.0"}
            </span>
            <span className="total-avaliacoes">
              ({adestrador.total_avaliacoes || 0} avaliações)
            </span>
          </div>

          <div className="info-basica">
            <div className="info-item">
              <FaClock />
              <span>{adestrador.experiencia} anos de experiência</span>
            </div>
            <div className="info-item">
              <FaMapMarkerAlt />
              <span>{adestrador.userId?.endereco?.cidade}</span>
            </div>
            <div className="info-item">
              <FaDollarSign />
              <span>R$ {adestrador.preco_por_hora}/hora</span>
            </div>
          </div>

          {usuarioLogado && tipoUsuario === "cliente" && (
            <div className="acoes">
              <Link to={`/agendamento/${adestrador.userId._id}`} className="btn-agendar">
                Agendar Sessão
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Especialidades */}
      <section className="secao-especialidades">
        <h2>Especialidades</h2>
        <div className="especialidades-tags">
          {adestrador.especialidades?.map((esp) => (
            <span key={esp} className="tag-especialidade-grande">
              {especialidadeLabels[esp] || esp}
            </span>
          ))}
        </div>
      </section>

      {/* Sobre */}
      <section className="secao-sobre">
        <h2>Sobre o Profissional</h2>
        <p>{adestrador.descricao}</p>
        
        {/* Informações Comerciais */}
        {(adestrador.cnpj || adestrador.emailComercial || adestrador.whatsapp) && (
          <div className="info-comercial" style={{ marginTop: "20px", padding: "15px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
            <h3 style={{ marginBottom: "10px", fontSize: "16px" }}>Informações de Contato</h3>
            {adestrador.razaoSocial && <p><strong>Razão Social:</strong> {adestrador.razaoSocial}</p>}
            {adestrador.cnpj && <p><strong>CNPJ:</strong> {adestrador.cnpj}</p>}
            {adestrador.inscricaoMunicipal && <p><strong>Inscrição Municipal:</strong> {adestrador.inscricaoMunicipal}</p>}
            {adestrador.emailComercial && <p><strong>E-mail:</strong> {adestrador.emailComercial}</p>}
            {adestrador.telefoneComercial && <p><strong>Telefone:</strong> {adestrador.telefoneComercial}</p>}
            {adestrador.whatsapp && <p><strong>WhatsApp:</strong> {adestrador.whatsapp}</p>}
            {adestrador.site && <p><strong>Site:</strong> <a href={adestrador.site} target="_blank" rel="noopener noreferrer">{adestrador.site}</a></p>}
            {adestrador.redesSociais && (
              <div style={{ marginTop: "10px" }}>
                {adestrador.redesSociais.facebook && <p><strong>Facebook:</strong> {adestrador.redesSociais.facebook}</p>}
                {adestrador.redesSociais.instagram && <p><strong>Instagram:</strong> {adestrador.redesSociais.instagram}</p>}
                {adestrador.redesSociais.tiktok && <p><strong>TikTok:</strong> {adestrador.redesSociais.tiktok}</p>}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Certificações */}
      {adestrador.certificacoes && adestrador.certificacoes.length > 0 && (
        <section className="secao-certificacoes">
          <h2>
            <FaCertificate /> Certificações
          </h2>
          <ul className="lista-certificacoes">
            {adestrador.certificacoes.map((cert, index) => (
              <li key={index}>{cert}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Disponibilidade */}
      <section className="secao-disponibilidade">
        <h2>Disponibilidade</h2>
        <div className="disponibilidade-grid">
          {Object.entries(adestrador.disponibilidade || {}).map(
            ([dia, horarios]) =>
              horarios &&
              horarios.length > 0 && (
                <div key={dia} className="dia-horarios">
                  <h4>{dia.charAt(0).toUpperCase() + dia.slice(1)}</h4>
                  {horarios.map((horario, index) => (
                    <div key={index} className="horario">
                      {horario.inicio} - {horario.fim}
                    </div>
                  ))}
                </div>
              ),
          )}
        </div>
      </section>

      {/* Avaliações */}
      <section className="secao-avaliacoes">
        <h2>Avaliações ({avaliacoes.length})</h2>
        {avaliacoes.length === 0 ? (
          <p>Ainda não há avaliações para este adestrador.</p>
        ) : (
          <div className="avaliacoes-lista">
            {avaliacoes.map((avaliacao) => (
              <div key={avaliacao._id} className="avaliacao-card">
                <div className="avaliacao-header">
                  <span className="nome-cliente">
                    {avaliacao.cliente?.nome}
                  </span>
                  <div className="rating-avaliacao">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        className={
                          i < avaliacao.nota ? "star-filled" : "star-empty"
                        }
                      />
                    ))}
                  </div>
                  <span className="data-avaliacao">
                    {new Date(avaliacao.criadoEm).toLocaleDateString()}
                  </span>
                </div>
                {avaliacao.comentario && (
                  <p className="comentario-avaliacao">{avaliacao.comentario}</p>
                )}
                {avaliacao.aspectos && (
                  <div className="aspectos-avaliacao">
                    {Object.entries(avaliacao.aspectos).map(
                      ([aspecto, nota]) => (
                        <div key={aspecto} className="aspecto">
                          <span>{aspecto.replace("_", " ")}: </span>
                          <div className="mini-rating">
                            {[...Array(5)].map((_, i) => (
                              <FaStar
                                key={i}
                                className={
                                  i < nota
                                    ? "star-mini-filled"
                                    : "star-mini-empty"
                                }
                              />
                            ))}
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default DetalhesAdestrador;
