import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaDog,
  FaShoppingBag,
  FaCalendarAlt,
  FaUsers,
  FaStar,
  FaArrowRight,
  FaCheckCircle,
  FaCreditCard,
  FaTruck,
  FaMapMarkerAlt,
  FaDollarSign,
} from "react-icons/fa";
import "./Home.css";

const Home = () => {
  const [produtos, setProdutos] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [parceiros, setParceiros] = useState([]);
  const [erro, setErro] = useState("");
  const tipoUsuario = localStorage.getItem("tipoUsuario");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, sRes, parceiroRes] = await Promise.all([
          fetch(API_URL + "/api/produtos?limit=6"),
          fetch(API_URL + "/api/servicos?limit=6"),
          fetch(API_URL + "/api/adestradores?limit=6"),
        ]);
        if (!pRes.ok || !sRes.ok || !parceiroRes.ok) throw new Error("Erro ao buscar dados");
        const [pData, sData, parceiroData] = await Promise.all([
          pRes.json(),
          sRes.json(),
          parceiroRes.json(),
        ]);
        setProdutos(pData || []);
        setServicos(sData || []);
        setParceiros(parceiroData || []);
      } catch (err) {
        console.error(err);
        setErro("Erro ao carregar dados.");
      }
    };

    fetchData();
  }, []);

  const depoimentosFixos = [
    {
      nome: "Carlos Silva",
      texto: "Melhor aplicativo de pet care que existe! Meu cachorro adora.",
      estrelas: 5,
      avatar: "https://i.pravatar.cc/400?img=10",
    },
    {
      nome: "Maria Santos",
      texto: "Profissionais de qualidade e preços justos. Super recomendo!",
      estrelas: 5,
      avatar: "https://i.pravatar.cc/400?img=11",
    },
    {
      nome: "Pedro Costa",
      texto: "Agendamento fácil e rápido. Pet voltou muito feliz!",
      estrelas: 4,
      avatar: "https://i.pravatar.cc/400?img=12",
    },
  ];

  return (
    <div className="home-container">
      {/* ==================== HERO SECTION ==================== */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Bem-vindo ao PetHub+</h1>
          <p>
            Tudo que seu melhor amigo precisa em um só lugar. Produtos,
            serviços e cuidados profissionais.
          </p>
          <div className="hero-buttons">
            <Link to="/produtos" className="btn-primary">
              <span>Explorar Produtos</span>
            </Link>
            <Link to="/servicos" className="btn-secondary">
              <span>Ver Serviços</span>
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <img
            src="https://images.pexels.com/photos/3062515/pexels-photo-3062515.jpeg?auto=compress&cs=tinysrgb&w=600"
            alt="Cão feliz"
          />
        </div>
      </section>

      {/* ==================== CATEGORIAS ==================== */}
      <section className="categories">
        <h2>Categorias Principais</h2>
        <div className="categories-grid">
          <Link to="/produtos" className="category-card">
            <div className="category-icon">
              <FaShoppingBag />
            </div>
            <h3>Produtos</h3>
            <p>Rações, brinquedos, acessórios e mais</p>
          </Link>

          <Link to="/servicos" className="category-card">
            <div className="category-icon">
              <FaCalendarAlt />
            </div>
            <h3>Serviços</h3>
            <p>Adestramento, banho, passeio</p>
          </Link>

          <Link to="/buscar-parceiros" className="category-card">
            <div className="category-icon">
              <FaUsers />
            </div>
            <h3>Parceiros</h3>
            <p>Encontre o melhor para seu pet</p>
          </Link>
        </div>
      </section>

      {/* ==================== PARCEIROS EM DESTAQUE ==================== */}
      <section className="destaques-section">
        <h2>
          <span>Parceiros em Destaque</span>
        </h2>
        {erro ? (
          <p className="erro-message">{erro}</p>
        ) : (
          <div className="adestradores-grid">
            {parceiros.slice(0, 3).map((parceiro) => {
              const resolveUrl = (p) => {
                if (!p) return null;
                return p.startsWith("http") ? p : `${API_URL}${p}`;
              };

              const avatarSrc = resolveUrl(parceiro.userId?.avatar) || resolveUrl(parceiro.avatar) || "https://via.placeholder.com/150";
              const nomeParceiro = parceiro.userId?.nome || parceiro.nome || "Parceiro";
              const cidadeParceiro = parceiro.userId?.endereco?.cidade || parceiro.cidade || "Cidade não informada";
              const avaliacaoParceiro = (parceiro.avaliacao_media || parceiro.avaliacaoMedia || 5.0).toFixed(1);

              return (
                <div key={parceiro._id} className="card-adestrador">
                  <div className="card-header">
                    <img src={avatarSrc} alt={nomeParceiro} className="avatar" />
                    <div className="card-info">
                      <h3>{nomeParceiro}</h3>
                      <div className="rating">
                        <FaStar className="star-filled" />
                        <span>{avaliacaoParceiro}</span>
                      </div>
                    </div>
                  </div>

                  <p className="card-descricao">
                    {parceiro.bio || parceiro.descricao || parceiro.especialidade || "Profissional qualificado"}
                  </p>

                  <div className="card-tags">
                    {parceiro.especialidades?.slice(0, 2).map((esp, idx) => (
                      <span key={idx} className="tag">
                        {esp.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>

                  <div className="card-footer">
                    <div className="preco">
                      <FaMapMarkerAlt />
                      <span>{cidadeParceiro}</span>
                    </div>
                  </div>

                  <Link to={`/parceiro/${parceiro._id}`} className="btn-ver-perfil">
                    Ver Perfil
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ==================== SERVIÇOS EM DESTAQUE ==================== */}
      <section className="destaques-section">
        <h2>
          <span>Serviços em Destaque</span>
        </h2>
        {erro ? (
          <p className="erro-message">{erro}</p>
        ) : (
          <div className="adestradores-grid">
            {servicos.slice(0, 3).map((s) => (
              <div key={s._id} className="card-adestrador">
                <div className="card-header">
                  <img src={s.imagem} alt={s.titulo} className="avatar" />
                  <div className="card-info">
                    <h3>{s.titulo}</h3>
                    <div className="rating">
                      <FaStar className="star-filled" />
                      <span>4.8</span>
                    </div>
                  </div>
                </div>

                <p className="card-descricao">{s.descricao}</p>

                <div className="card-footer">
                  <div className="preco">
                    <FaDollarSign />
                    <span>R$ {s.preco?.toFixed(2) || "0.00"}</span>
                  </div>
                </div>

                {tipoUsuario !== "parceiro" && (
                  <Link to="/servicos" className="btn-ver-perfil">
                    Agendar
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ==================== PRODUTOS POPULARES ==================== */}
      <section className="especialidades-section">
        <h2>
          <span>Produtos Mais Vendidos</span>
        </h2>
        {erro ? (
          <p className="erro-message">{erro}</p>
        ) : (
          <div className="adestradores-grid produtos-grid">
            {produtos.slice(0, 6).map((p) => (
              <div key={p._id} className="card-adestrador card-produto-home">
                <div className="card-header">
                  <img src={p.imagem} alt={p.nome} className="avatar" />
                  <div className="card-info">
                    <h3>{p.nome}</h3>
                    <div className="rating">
                      <FaStar className="star-filled" />
                      <span>{p.avaliacao?.toFixed(1) || "4.5"}</span>
                    </div>
                  </div>
                </div>

                <p style={{ color: "#999", fontSize: "0.9rem" }}>
                  {p.categoria}
                </p>

                <div className="card-footer">
                  <div className="preco">
                    <FaDollarSign />
                    <span>R$ {p.preco?.toFixed(2) || "0.00"}</span>
                  </div>
                </div>

                <Link to="/produtos" className="btn-ver-perfil">
                  Ver Produto
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ==================== POR QUE ESCOLHER PETHUB ==================== */}
      <section className="como-funciona">
        <h2>
          <span>Por que Escolher PetHub+?</span>
        </h2>
        <div className="passos-grid">
          <div className="passo">
            <div className="passo-numero">
              <FaCheckCircle />
            </div>
            <h3>Profissionais Verificados</h3>
            <p>Todos os profissionais são cuidadosamente selecionados</p>
          </div>
          <div className="passo">
            <div className="passo-numero">
              <FaTruck />
            </div>
            <h3>Entrega Rápida</h3>
            <p>Receba seus produtos em até 24h</p>
          </div>
          <div className="passo">
            <div className="passo-numero">
              <FaCreditCard />
            </div>
            <h3>Pagamento Seguro</h3>
            <p>Múltiplas formas de pagamento com segurança</p>
          </div>
          <div className="passo">
            <div className="passo-numero">
              <FaDog />
            </div>
            <h3>Amor aos Pets</h3>
            <p>Cuidamos com o mesmo amor que você tem</p>
          </div>
        </div>
      </section>

      {/* ==================== DEPOIMENTOS ==================== */}
      <section className="especialidades-section">
        <h2>
          <span>O que nossos clientes dizem</span>
        </h2>
        <div className="depoimentos-grid">
          {depoimentosFixos.map((dep, index) => (
            <div key={index} className="passo testimonial">
              <div className="testimonial-header">
                <img src={dep.avatar} alt={dep.nome} />
                <div>
                  <h4>{dep.nome}</h4>
                  <div className="testimonial-stars">
                    {[...Array(dep.estrelas)].map((_, i) => (
                      <FaStar key={i} className="star-filled" />
                    ))}
                  </div>
                </div>
              </div>
              <p>{dep.texto}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
