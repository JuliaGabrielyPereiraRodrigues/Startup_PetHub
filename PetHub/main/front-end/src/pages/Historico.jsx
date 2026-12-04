import { API_URL } from "../services/api";
import React, { useState, useEffect, useCallback } from "react";
import {
  FaCalendarAlt,
  FaBoxOpen,
  FaDog,
  FaSyringe,
  FaFilter,
  FaHistory,
} from "react-icons/fa";
import "./Historico.css";

const Historico = () => {
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroMes, setFiltroMes] = useState("todos");
  const [filtroPet, setFiltroPet] = useState("todos");
  const [pets, setPets] = useState([]);

  const tipoUsuario = localStorage.getItem("tipoUsuario");

  const carregarDados = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      // Buscar agendamentos
      const responseAgendamentos = await fetch(
        API_URL + "/api/agendamentos",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      let itens = [];

      if (responseAgendamentos.ok) {
        const agendamentos = await responseAgendamentos.json();
        itens = itens.concat(
          agendamentos.map((a) => ({
            ...a,
            tipo: "agendamento",
            data: a.data_hora,
            titulo: `Agendamento - ${a.servico?.tipo || "Serviço"}`,
            icone: <FaCalendarAlt />,
          }))
        );
      }

      // Buscar pedidos (clientes)
      if (tipoUsuario === "cliente") {
        console.log("📦 Buscando pedidos para histórico...");
        
        const responsePedidos = await fetch(
          API_URL + "/api/pedidos",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (responsePedidos.ok) {
          const pedidos = await responsePedidos.json();
          console.log("📦 Pedidos retornados:", pedidos);
          
          itens = itens.concat(
            pedidos.map((p) => ({
              ...p,
              tipo: "pedido",
              data: p.criadoEm,
              titulo: `Pedido #${p._id.substring(0, 8)}`,
              icone: <FaBoxOpen />,
            }))
          );
          
          console.log("📦 Itens após adicionar pedidos:", itens.length);
        } else {
          console.error("❌ Erro ao buscar pedidos:", await responsePedidos.text());
        }

        // Buscar pets e vacinas
        const responsePets = await fetch(API_URL + "/api/pets", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (responsePets.ok) {
          const petsData = await responsePets.json();
          setPets(petsData);

          // Adicionar vacinas ao histórico
          petsData.forEach((pet) => {
            pet.vacinas.forEach((vacina) => {
              itens.push({
                _id: vacina._id,
                tipo: "vacina",
                data: vacina.dataAplicacao,
                titulo: `Vacina: ${vacina.nome}`,
                pet: pet,
                vacina: vacina,
                status: "concluido",
                icone: <FaSyringe />,
              });
            });
          });
        }
      }

      // Ordenar por data (mais recente primeiro)
      itens.sort((a, b) => new Date(b.data) - new Date(a.data));

      setHistorico(itens);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
    } finally {
      setCarregando(false);
    }
  }, [tipoUsuario]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const filtrarHistorico = () => {
    return historico.filter((item) => {
      // Filtro por tipo
      if (filtroTipo !== "todos" && item.tipo !== filtroTipo) return false;

      // Filtro por status
      if (filtroStatus !== "todos" && item.status !== filtroStatus)
        return false;

      // Filtro por mês
      if (filtroMes !== "todos") {
        const itemMes = new Date(item.data).getMonth();
        if (parseInt(filtroMes) !== itemMes) return false;
      }

      // Filtro por pet (apenas vacinas e agendamentos)
      if (filtroPet !== "todos") {
        if (item.tipo === "vacina" && item.pet?._id !== filtroPet) return false;
        if (
          item.tipo === "agendamento" &&
          item.cao?.nome !==
            pets.find((p) => p._id === filtroPet)?.nome
        )
          return false;
      }

      return true;
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pendente: "#f39c12",
      confirmado: "#3498db",
      em_andamento: "#9b59b6",
      concluido: "#27ae60",
      cancelado: "#e74c3c",
      entregue: "#27ae60",
    };
    return colors[status] || "#95a5a6";
  };

  const historicoFiltrado = filtrarHistorico();

  if (carregando) {
    return <div className="loading">Carregando histórico...</div>;
  }

  return (
    <div className="historico-container">
      <div className="historico-header">
        <h1>
          <FaHistory /> Histórico Completo
        </h1>
        <p>Visualize todo o seu histórico de atividades</p>
      </div>

      {/* Filtros */}
      <div className="filtros-container">
        <div className="filtro-group">
          <label>
            <FaFilter /> Tipo:
          </label>
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
          >
            <option value="todos">Todos</option>
            <option value="agendamento">Agendamentos</option>
            <option value="pedido">Pedidos</option>
            <option value="vacina">Vacinas</option>
          </select>
        </div>

        <div className="filtro-group">
          <label>Status:</label>
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
          >
            <option value="todos">Todos</option>
            <option value="pendente">Pendente</option>
            <option value="confirmado">Confirmado</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="concluido">Concluído</option>
            <option value="entregue">Entregue</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>

        <div className="filtro-group">
          <label>Mês:</label>
          <select
            value={filtroMes}
            onChange={(e) => setFiltroMes(e.target.value)}
          >
            <option value="todos">Todos</option>
            <option value="0">Janeiro</option>
            <option value="1">Fevereiro</option>
            <option value="2">Março</option>
            <option value="3">Abril</option>
            <option value="4">Maio</option>
            <option value="5">Junho</option>
            <option value="6">Julho</option>
            <option value="7">Agosto</option>
            <option value="8">Setembro</option>
            <option value="9">Outubro</option>
            <option value="10">Novembro</option>
            <option value="11">Dezembro</option>
          </select>
        </div>

        {tipoUsuario === "cliente" && pets.length > 0 && (
          <div className="filtro-group">
            <label>
              <FaDog /> Pet:
            </label>
            <select
              value={filtroPet}
              onChange={(e) => setFiltroPet(e.target.value)}
            >
              <option value="todos">Todos</option>
              {pets.map((pet) => (
                <option key={pet._id} value={pet._id}>
                  {pet.nome}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Resultados */}
      <div className="historico-stats">
        <span>
          <strong>{historicoFiltrado.length}</strong> resultado
          {historicoFiltrado.length !== 1 ? "s" : ""} encontrado
          {historicoFiltrado.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Lista de Histórico */}
      {historicoFiltrado.length === 0 ? (
        <div className="sem-historico">
          <FaHistory size={60} />
          <p>Nenhum registro encontrado com os filtros selecionados</p>
        </div>
      ) : (
        <div className="historico-lista">
          {historicoFiltrado.map((item, index) => (
            <div key={`${item.tipo}-${item._id}-${index}`} className="historico-item">
              <div className="historico-item-icon">{item.icone}</div>
              <div className="historico-item-content">
                <div className="historico-item-header">
                  <h3>{item.titulo}</h3>
                  {item.status && (
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(item.status) }}
                    >
                      {item.status}
                    </span>
                  )}
                </div>
                <p className="historico-item-data">
                  {new Date(item.data).toLocaleDateString("pt-BR")} às{" "}
                  {new Date(item.data).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>

                {item.tipo === "agendamento" && (
                  <div className="historico-item-detalhes">
                    <p>
                      <strong>Pet:</strong> {item.cao?.nome}
                    </p>
                    <p>
                      <strong>Serviço:</strong> {item.servico?.tipo}
                    </p>
                  </div>
                )}

                {item.tipo === "pedido" && (
                  <div className="historico-item-detalhes">
                    <p>
                      <strong>Total:</strong> R${" "}
                      {item.total?.toFixed(2).replace(".", ",")}
                    </p>
                    <p>
                      <strong>Itens:</strong> {item.itens?.length}
                    </p>
                  </div>
                )}

                {item.tipo === "vacina" && (
                  <div className="historico-item-detalhes">
                    <p>
                      <strong>Pet:</strong> {item.pet?.nome}
                    </p>
                    {item.vacina.proximaDose && (
                      <p>
                        <strong>Próxima Dose:</strong>{" "}
                        {new Date(item.vacina.proximaDose).toLocaleDateString(
                          "pt-BR"
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Historico;
