import { API_URL } from "../services/api";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaBoxOpen,
  FaServicestack,
} from "react-icons/fa";
import "./GerenciarOfertas.css";

const GerenciarOfertas = () => {
  const navigate = useNavigate();
  const [aba, setAba] = useState("produtos"); // 'produtos' ou 'servicos'
  const [produtos, setProdutos] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [tipoModal, setTipoModal] = useState("produto"); // 'produto' ou 'servico'
  const [editando, setEditando] = useState(null);
  const [formData, setFormData] = useState({
    // Produto
    nome: "",
    categoria: "Rações",
    preco: "",
    imagem: "",
    descricao: "",
    estoque: "",
    imagemArquivo: null,
    // Serviço
    titulo: "",
    duracao: "",
  });

  const categoriasServicos = ["Higiene", "Passeio", "Hospedagem", "Daycare", "Veterinário"];

  const tipoUsuario = localStorage.getItem("tipoUsuario");

  useEffect(() => {
    if (tipoUsuario !== "parceiro") {
      navigate("/acesso-negado");
      return;
    }
    carregarDados();
  }, [tipoUsuario, navigate]);

  const carregarDados = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      // Buscar produtos do parceiro
      const resProdutos = await fetch(
        `${API_URL}/api/produtos?parceiro=${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (resProdutos.ok) {
        const dataProdutos = await resProdutos.json();
        setProdutos(dataProdutos);
      }

      // Buscar serviços do parceiro
      const resServicos = await fetch(
        `${API_URL}/api/servicos?provider=${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (resServicos.ok) {
        const dataServicos = await resServicos.json();
        setServicos(dataServicos);
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setCarregando(false);
    }
  };

  const abrirModal = (tipo, item = null) => {
    setTipoModal(tipo);
    setEditando(item);

    if (item) {
      if (tipo === "produto") {
        setFormData({
          nome: item.nome || "",
          categoria: item.categoria || "Rações",
          preco: item.preco || "",
          imagem: item.imagem || "",
          descricao: item.descricao || "",
          estoque: item.estoque || "",
          imagemArquivo: null,
          titulo: "",
          duracao: "",
        });
      } else {
        setFormData({
          nome: "",
          categoria: "",
          estoque: "",
          titulo: item.titulo || "",
          preco: item.preco || "",
          imagem: item.imagem || "",
          descricao: item.descricao || "",
          duracao: item.duracao || "",
          imagemArquivo: null,
        });
      }
    } else {
      setFormData({
        nome: "",
        categoria: tipo === "produto" ? "Rações" : "Higiene",
        preco: "",
        imagem: "",
        descricao: "",
        estoque: "",
        titulo: "",
        duracao: "",
        imagemArquivo: null,
      });
    }
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditando(null);
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setFormData((prev) => ({ ...prev, imagemArquivo: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const salvarItem = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      if (tipoModal === "produto") {
        const url = editando
          ? `${API_URL}/api/produtos/${editando._id}`
          : API_URL + "/api/produtos";
        const method = editando ? "PUT" : "POST";

        // Criar FormData para enviar arquivo
        const form = new FormData();
        form.append("nome", formData.nome);
        form.append("categoria", formData.categoria);
        form.append("preco", parseFloat(formData.preco));
        form.append("estoque", parseInt(formData.estoque, 10));
        form.append("descricao", formData.descricao);
        form.append("criador", userId);
        
        // Adicionar imagem: arquivo se enviado, senão URL
        if (formData.imagemArquivo) {
          form.append("imagem", formData.imagemArquivo);
        } else if (formData.imagem) {
          form.append("imagem", formData.imagem);
        }

        const response = await fetch(url, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: form,
        });

        if (response.ok) {
          alert(
            editando
              ? "Produto atualizado com sucesso!"
              : "Produto criado com sucesso!"
          );
          fecharModal();
          carregarDados();
        } else {
          const data = await response.json();
          alert(data.erro || "Erro ao salvar produto");
        }
      } else {
        const url = editando
          ? `${API_URL}/api/servicos/${editando._id}`
          : API_URL + "/api/servicos";
        const method = editando ? "PUT" : "POST";

        // Criar FormData para enviar arquivo
        const form = new FormData();
        form.append("titulo", formData.titulo);
        form.append("categoria", formData.categoria);
        form.append("preco", parseFloat(formData.preco));
        form.append("duracao", parseInt(formData.duracao, 10));
        form.append("descricao", formData.descricao);
        form.append("criador", userId);
        
        // Adicionar imagem: arquivo se enviado, senão URL
        if (formData.imagemArquivo) {
          form.append("imagem", formData.imagemArquivo);
        } else if (formData.imagem) {
          form.append("imagem", formData.imagem);
        }

        const response = await fetch(url, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: form,
        });

        if (response.ok) {
          alert(
            editando
              ? "Serviço atualizado com sucesso!"
              : "Serviço criado com sucesso!"
          );
          fecharModal();
          carregarDados();
        } else {
          const data = await response.json();
          alert(data.erro || "Erro ao salvar serviço");
        }
      }
    } catch (error) {
      alert("Erro ao salvar. Tente novamente.");
      console.error(error);
    }
  };

  const removerItem = async (tipo, id) => {
    if (!confirm(`Tem certeza que deseja remover este ${tipo}?`)) return;

    try {
      const token = localStorage.getItem("token");
      const url =
        tipo === "produto"
          ? `${API_URL}/api/produtos/${id}`
          : `${API_URL}/api/servicos/${id}`;

      const response = await fetch(url, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        alert(`${tipo === "produto" ? "Produto" : "Serviço"} removido com sucesso!`);
        carregarDados();
      } else {
        alert("Erro ao remover");
      }
    } catch (error) {
      alert("Erro ao remover");
      console.error(error);
    }
  };

  if (carregando) {
    return (
      <div className="loading-container">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="gerenciar-ofertas-container">
      <div className="ofertas-header">
        <h1>Gerenciar Minhas Ofertas</h1>
        <p>Crie e gerencie seus produtos e serviços</p>
      </div>

      <div className="abas-ofertas">
        <button
          className={`aba-btn ${aba === "produtos" ? "ativa" : ""}`}
          onClick={() => setAba("produtos")}
        >
          <FaBoxOpen /> Produtos ({produtos.length})
        </button>
        <button
          className={`aba-btn ${aba === "servicos" ? "ativa" : ""}`}
          onClick={() => setAba("servicos")}
        >
          <FaServicestack /> Serviços ({servicos.length})
        </button>
      </div>

      {aba === "produtos" ? (
        <div className="secao-ofertas">
          <div className="secao-header">
            <h2>Meus Produtos</h2>
            <button
              className="btn-adicionar"
              onClick={() => abrirModal("produto")}
            >
              <FaPlus /> Novo Produto
            </button>
          </div>

          {produtos.length === 0 ? (
            <div className="sem-itens">
              <FaBoxOpen size={60} />
              <p>Nenhum produto cadastrado</p>
              <button
                className="btn-cadastrar"
                onClick={() => abrirModal("produto")}
              >
                Criar Primeiro Produto
              </button>
            </div>
          ) : (
            <div className="grid-ofertas">
              {produtos.map((produto) => (
                <div key={produto._id} className="card-oferta">
                  <div className="oferta-imagem">
                    {produto.imagem ? (
                      <img src={produto.imagem} alt={produto.nome} />
                    ) : (
                      <div className="placeholder-imagem">
                        <FaBoxOpen size={40} />
                      </div>
                    )}
                  </div>
                  <div className="oferta-info">
                    <h3>{produto.nome}</h3>
                    <p className="categoria">{produto.categoria}</p>
                    {produto.descricao && (
                      <p className="descricao">{produto.descricao}</p>
                    )}
                    <p className="preco">R$ {produto.preco?.toFixed(2)}</p>
                    <p className="estoque">
                      {produto.estoque > 0
                        ? `${produto.estoque} em estoque`
                        : "Sem estoque"}
                    </p>
                  </div>
                  <div className="oferta-acoes">
                    <button
                      className="btn-editar"
                      onClick={() => abrirModal("produto", produto)}
                    >
                      <FaEdit /> Editar
                    </button>
                    <button
                      className="btn-remover"
                      onClick={() => removerItem("produto", produto._id)}
                    >
                      <FaTrash /> Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="secao-ofertas">
          <div className="secao-header">
            <h2>Meus Serviços</h2>
            <button
              className="btn-adicionar"
              onClick={() => abrirModal("servico")}
            >
              <FaPlus /> Novo Serviço
            </button>
          </div>

          {servicos.length === 0 ? (
            <div className="sem-itens">
              <FaServicestack size={60} />
              <p>Nenhum serviço cadastrado</p>
              <button
                className="btn-cadastrar"
                onClick={() => abrirModal("servico")}
              >
                Criar Primeiro Serviço
              </button>
            </div>
          ) : (
            <div className="grid-ofertas">
              {servicos.map((servico) => (
                <div key={servico._id} className="card-oferta">
                  <div className="oferta-imagem">
                    {servico.imagem ? (
                      <img src={servico.imagem} alt={servico.titulo} />
                    ) : (
                      <div className="placeholder-imagem">
                        <FaServicestack size={40} />
                      </div>
                    )}
                  </div>
                  <div className="oferta-info">
                    <h3>{servico.titulo}</h3>
                    <p className="descricao">{servico.descricao}</p>
                    <p className="preco">R$ {servico.preco?.toFixed(2)}</p>
                    <p className="duracao">Duração: {servico.duracao} min</p>
                  </div>
                  <div className="oferta-acoes">
                    <button
                      className="btn-editar"
                      onClick={() => abrirModal("servico", servico)}
                    >
                      <FaEdit /> Editar
                    </button>
                    <button
                      className="btn-remover"
                      onClick={() => removerItem("servico", servico._id)}
                    >
                      <FaTrash /> Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal de Criação/Edição */}
      {modalAberto && (
        <div className="modal-overlay" onClick={fecharModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>
              {editando ? "Editar" : "Criar"}{" "}
              {tipoModal === "produto" ? "Produto" : "Serviço"}
            </h2>
            <form onSubmit={salvarItem}>
              {tipoModal === "produto" ? (
                <>
                  <div className="form-group">
                    <label>Nome do Produto *</label>
                    <input
                      type="text"
                      name="nome"
                      value={formData.nome}
                      onChange={handleChange}
                      required
                      placeholder="Ex: Ração Premium"
                    />
                  </div>

                  <div className="form-group">
                    <label>Categoria *</label>
                    <select
                      name="categoria"
                      value={formData.categoria}
                      onChange={handleChange}
                      required
                    >
                      <option value="Rações">Rações</option>
                      <option value="Petiscos">Petiscos</option>
                      <option value="Brinquedos">Brinquedos</option>
                      <option value="Higiene">Higiene</option>
                      <option value="Acessórios">Acessórios</option>
                      <option value="Farmácia">Farmácia</option>
                    </select>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Preço (R$) *</label>
                      <input
                        type="number"
                        name="preco"
                        value={formData.preco}
                        onChange={handleChange}
                        required
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>

                    <div className="form-group">
                      <label>Estoque *</label>
                      <input
                        type="number"
                        name="estoque"
                        value={formData.estoque}
                        onChange={handleChange}
                        required
                        min="0"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Imagem do Produto</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleChange}
                      placeholder="Selecione uma imagem"
                    />
                    <small style={{ color: "#999", marginTop: "8px", display: "block" }}>
                      Ou forneça a URL abaixo se preferir
                    </small>
                  </div>

                  <div className="form-group">
                    <label>URL da Imagem (opcional)</label>
                    <input
                      type="url"
                      name="imagem"
                      value={formData.imagem}
                      onChange={handleChange}
                      placeholder="https://exemplo.com/imagem.jpg"
                    />
                  </div>

                  <div className="form-group">
                    <label>Descrição</label>
                    <textarea
                      name="descricao"
                      value={formData.descricao}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Descreva o produto..."
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label>Título do Serviço *</label>
                    <input
                      type="text"
                      name="titulo"
                      value={formData.titulo}
                      onChange={handleChange}
                      required
                      placeholder="Ex: Banho e Tosa"
                    />
                  </div>

                  <div className="form-group">
                    <label>Categoria *</label>
                    <select
                      name="categoria"
                      value={formData.categoria}
                      onChange={handleChange}
                      required
                    >
                      {categoriasServicos.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Preço (R$) *</label>
                      <input
                        type="number"
                        name="preco"
                        value={formData.preco}
                        onChange={handleChange}
                        required
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>

                    <div className="form-group">
                      <label>Duração (min) *</label>
                      <input
                        type="number"
                        name="duracao"
                        value={formData.duracao}
                        onChange={handleChange}
                        required
                        min="1"
                        placeholder="60"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Imagem do Serviço</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleChange}
                      placeholder="Selecione uma imagem"
                    />
                    <small style={{ color: "#999", marginTop: "8px", display: "block" }}>
                      Ou forneça a URL abaixo se preferir
                    </small>
                  </div>

                  <div className="form-group">
                    <label>URL da Imagem (opcional)</label>
                    <input
                      type="url"
                      name="imagem"
                      value={formData.imagem}
                      onChange={handleChange}
                      placeholder="https://exemplo.com/imagem.jpg"
                    />
                  </div>

                  <div className="form-group">
                    <label>Descrição</label>
                    <textarea
                      name="descricao"
                      value={formData.descricao}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Descreva o serviço..."
                    />
                  </div>
                </>
              )}

              <div className="modal-acoes">
                <button type="button" onClick={fecharModal} className="btn-cancelar">
                  Cancelar
                </button>
                <button type="submit" className="btn-salvar">
                  {editando ? "Atualizar" : "Criar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GerenciarOfertas;
