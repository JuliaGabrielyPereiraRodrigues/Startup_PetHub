// App.jsx - Componente Principal
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import BuscarParceiros from "./pages/BuscarAdestradores";
import Servicos from "./pages/Servicos";
import Produtos from "./pages/Produtos";
import DetalhesProduto from "./pages/DetalhesProduto";
import CriarPerfil from "./pages/CriarPerfil";
import AcessoNegado from "./pages/AcessoNegado";
import DetalhesAdestrador from "./pages/DetalhesAdestrador";
import Agendamento from "./pages/Agendamento";
import AgendamentoServico from "./pages/AgendamentoServico";
import MeusAgendamentos from "./pages/MeusAgendamentos";
import Chat from "./pages/Chat";
import PainelUsuario from "./pages/PainelUsuario";
import EditarPerfil from "./pages/EditarPerfil";
import Carrinho from "./pages/Carrinho";
import MeusPets from "./pages/MeusPets";
import GerenciarOfertas from "./pages/GerenciarOfertas";
import GerenciarCupons from "./pages/GerenciarCupons";
import GerenciarPedidos from "./pages/GerenciarPedidos";
import Historico from "./pages/Historico";
import RotaPrivada from "./components/RotaPrivada";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/buscar-parceiros" element={<BuscarParceiros />} />
        <Route path="/buscar-adestradores" element={<BuscarParceiros />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/produtos/:id" element={<DetalhesProduto />} />
        <Route path="/servicos" element={<Servicos />} />
        <Route
          path="/criar-perfil"
          element={
            <RotaPrivada tipoPermitido="parceiro">
              <CriarPerfil />
            </RotaPrivada>
          }
        />
        <Route
          path="/agendamento/:adestradorId"
          element={
            <RotaPrivada tipoPermitido="cliente">
              <Agendamento />
            </RotaPrivada>
          }
        />
        <Route
          path="/agendamento-servico/:servicoId"
          element={
            <RotaPrivada tipoPermitido="cliente">
              <AgendamentoServico />
            </RotaPrivada>
          }
        />
        <Route
          path="/meus-agendamentos"
          element={
            <RotaPrivada>
              <MeusAgendamentos />
            </RotaPrivada>
          }
        />
        <Route path="/acesso-negado" element={<AcessoNegado />} />
        <Route path="/adestrador/:id" element={<DetalhesAdestrador />} />
        <Route path="/parceiro/:id" element={<DetalhesAdestrador />} />
        <Route
          path="/chat"
          element={
            <RotaPrivada>
              <Chat />
            </RotaPrivada>
          }
        />
        <Route
          path="/painel"
          element={
            <RotaPrivada>
              <PainelUsuario />
            </RotaPrivada>
          }
        />
        <Route
          path="/editar-perfil"
          element={
            <RotaPrivada>
              <EditarPerfil />
            </RotaPrivada>
          }
        />
        <Route
          path="/carrinho"
          element={
            <RotaPrivada>
              <Carrinho />
            </RotaPrivada>
          }
        />
        <Route
          path="/meus-pets"
          element={
            <RotaPrivada tipoPermitido="cliente">
              <MeusPets />
            </RotaPrivada>
          }
        />
        <Route
          path="/gerenciar-ofertas"
          element={
            <RotaPrivada tipoPermitido="parceiro">
              <GerenciarOfertas />
            </RotaPrivada>
          }
        />
        <Route
          path="/gerenciar-cupons"
          element={
            <RotaPrivada tipoPermitido="parceiro">
              <GerenciarCupons />
            </RotaPrivada>
          }
        />
        <Route
          path="/gerenciar-pedidos"
          element={
            <RotaPrivada tipoPermitido="parceiro">
              <GerenciarPedidos />
            </RotaPrivada>
          }
        />
        <Route
          path="/historico"
          element={
            <RotaPrivada>
              <Historico />
            </RotaPrivada>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;