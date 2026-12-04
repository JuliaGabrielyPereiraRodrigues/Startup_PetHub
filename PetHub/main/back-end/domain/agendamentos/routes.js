import { Router } from "express";
import Agendamento from "./model.js";
import Adestrador from "../adestradores/model.js";
import Pet from "../pets/model.js";
import { authMiddleware } from "../../middleware/auth.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";
import { criarNotificacao } from "../notificacoes/routes.js";

const router = Router();
router.param("id", validarObjectId);

router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.tipo !== "cliente") {
      return res
        .status(403)
        .json({ erro: "Apenas clientes podem criar agendamentos." });
    }

    const {
      adestrador,
      cao,
      servico,
      data_hora,
      endereco,
      observacoes_cliente,
    } = req.body;

    if (!adestrador || !cao || !servico || !data_hora) {
      return res.status(400).json({ erro: "Campos obrigatórios faltando." });
    }

    console.log("📝 Criando agendamento:", { adestrador, cao, servico: servico.tipo });

    // Buscar dados do pet se cao for um ID
    let caoData = cao;
    if (typeof cao === 'string') {
      const pet = await Pet.findById(cao);
      if (!pet) {
        return res.status(404).json({ erro: "Pet não encontrado." });
      }
      if (pet.dono?.toString() !== req.user.userId) {
        return res.status(403).json({ erro: "O pet informado não pertence a você." });
      }
      caoData = {
        nome: pet.nome,
        raca: pet.raca,
        idade: pet.idade,
        peso: pet.peso,
        temperamento: pet.temperamento,
      };
    }

    console.log("Procurando adestrador com userId:", adestrador);

    const adestradorExiste = await Adestrador.findOne({
      userId: adestrador,
      ativo: true,
    });
    
    if (!adestradorExiste) {
      console.log("Adestrador não encontrado. Tentando buscar por _id...");
      const adestradorPorId = await Adestrador.findOne({
        _id: adestrador,
        ativo: true,
      });
      
      if (!adestradorPorId) {
        return res.status(404).json({ 
          erro: "Parceiro não encontrado ou inativo.",
          detalhes: `ID fornecido: ${adestrador}`
        });
      }
      
      // Se encontrou por _id, usar o userId correto
      console.log("Adestrador encontrado por _id, usando userId:", adestradorPorId.userId);
      // Atualizar a referência para usar o userId correto
      const agendamento = new Agendamento({
        cliente: req.user.userId,
        adestrador: adestradorPorId.userId,
        cao: caoData,
        servico,
        data_hora: new Date(data_hora),
        endereco,
        observacoes_cliente,
      });
      
      await agendamento.save();
      
      const agendamentoPopulado = await Agendamento.findById(agendamento._id)
        .populate("cliente", "nome email")
        .populate("adestrador", "nome email");

      return res.status(201).json({
        mensagem: "Agendamento criado com sucesso!",
        agendamento: agendamentoPopulado,
      });
    }

    const dataAgendamento = new Date(data_hora);
    const conflito = await Agendamento.findOne({
      adestrador,
      data_hora: {
        $gte: new Date(dataAgendamento.getTime() - 60 * 60 * 1000), // 1h antes
        $lte: new Date(dataAgendamento.getTime() + 60 * 60 * 1000), // 1h depois
      },
      status: { $in: ["pendente", "confirmado", "em_andamento"] },
    });

    if (conflito) {
      return res.status(409).json({ erro: "Horário não disponível." });
    }

    const novoAgendamento = new Agendamento({
      cliente: req.user.userId,
      adestrador,
      cao: caoData,
      servico,
      data_hora: dataAgendamento,
      endereco,
      observacoes_cliente,
    });

    await novoAgendamento.save();

    const agendamentoPopulado = await Agendamento.findById(novoAgendamento._id)
      .populate("cliente", "nome email")
      .populate("adestrador", "nome email");

    // Criar notificação para o parceiro
    await criarNotificacao({
      usuario: adestrador,
      tipo: "novo_agendamento",
      titulo: "Novo Agendamento",
      mensagem: `Novo agendamento recebido de ${agendamentoPopulado.cliente.nome}`,
      link: "/meus-agendamentos",
      dados: { agendamentoId: novoAgendamento._id },
    });

    res.status(201).json({
      mensagem: "Agendamento criado com sucesso!",
      agendamento: agendamentoPopulado,
    });
  } catch (err) {
    console.error("Erro ao criar agendamento:", err);
    res.status(500).json({ erro: "Erro ao criar agendamento." });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const { status, data_inicio, data_fim } = req.query;

    let filtro = {};
    if (req.user.tipo === "cliente") {
      filtro.cliente = req.user.userId;
    } else {
      filtro.adestrador = req.user.userId;
    }

    console.log("Buscando agendamentos com filtro:", filtro);
    console.log("Tipo de usuário:", req.user.tipo);
    console.log("User ID:", req.user.userId);

    if (status) filtro.status = status;

    if (data_inicio || data_fim) {
      filtro.data_hora = {};
      if (data_inicio) filtro.data_hora.$gte = new Date(data_inicio);
      if (data_fim) filtro.data_hora.$lte = new Date(data_fim);
    }

    const agendamentos = await Agendamento.find(filtro)
      .populate("cliente", "nome email telefone")
      .populate("adestrador", "nome email telefone")
      .sort({ data_hora: -1 });

    console.log(`Encontrados ${agendamentos.length} agendamentos`);

    res.json(agendamentos);
  } catch (err) {
    console.error("Erro ao buscar agendamentos:", err);
    res.status(500).json({ erro: "Erro ao buscar agendamentos." });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const agendamento = await Agendamento.findById(req.params.id)
      .populate("cliente", "nome email telefone endereco avatar")
      .populate("adestrador", "nome email telefone endereco avatar");

    if (!agendamento) {
      return res.status(404).json({ erro: "Agendamento não encontrado." });
    }

    const isParticipante =
      agendamento.cliente._id.toString() === req.user.userId ||
      agendamento.adestrador._id.toString() === req.user.userId;

    if (!isParticipante) {
      return res.status(403).json({ erro: "Acesso negado." });
    }

    res.json(agendamento);
  } catch (err) {
    res.status(500).json({ erro: "Erro ao buscar agendamento." });
  }
});

router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status, relatorio_adestrador } = req.body;

    const agendamento = await Agendamento.findById(req.params.id);
    if (!agendamento) {
      return res.status(404).json({ erro: "Agendamento não encontrado." });
    }

    if (
      req.user.tipo === "cliente" &&
      agendamento.cliente.toString() !== req.user.userId
    ) {
      return res.status(403).json({ erro: "Acesso negado." });
    }
    if (
      req.user.tipo === "parceiro" &&
      agendamento.adestrador.toString() !== req.user.userId
    ) {
      return res.status(403).json({ erro: "Acesso negado." });
    }

    // Regras de transição: o cliente só pode cancelar; o parceiro gerencia o restante.
    const statusPermitidos = [
      "pendente",
      "confirmado",
      "em_andamento",
      "concluido",
      "cancelado",
    ];
    if (!statusPermitidos.includes(status)) {
      return res.status(400).json({ erro: "Status inválido." });
    }
    if (req.user.tipo === "cliente" && status !== "cancelado") {
      return res
        .status(403)
        .json({ erro: "Clientes só podem cancelar agendamentos." });
    }

    agendamento.status = status;
    agendamento.atualizadoEm = new Date();

    if (relatorio_adestrador && req.user.tipo === "parceiro") {
      agendamento.relatorio_adestrador = relatorio_adestrador;
    }

    await agendamento.save();

    // Criar notificações baseadas no status
    if (status === "confirmado") {
      await criarNotificacao({
        usuario: agendamento.cliente,
        tipo: "agendamento_confirmado",
        titulo: "Agendamento Confirmado",
        mensagem: "Seu agendamento foi confirmado pelo parceiro!",
        link: "/meus-agendamentos",
        dados: { agendamentoId: agendamento._id },
      });
    } else if (status === "cancelado") {
      const destinatario = req.user.tipo === "cliente" ? agendamento.adestrador : agendamento.cliente;
      await criarNotificacao({
        usuario: destinatario,
        tipo: "agendamento_cancelado",
        titulo: "Agendamento Cancelado",
        mensagem: "Um agendamento foi cancelado",
        link: "/meus-agendamentos",
        dados: { agendamentoId: agendamento._id },
      });
    }

    // Se o agendamento for concluído e for de vacina, registrar automaticamente no cartão de vacina do pet
    if (status === "concluido" && agendamento.servico?.tipo?.toLowerCase().includes("vacina")) {
      // Notificar cliente sobre conclusão
      await criarNotificacao({
        usuario: agendamento.cliente,
        tipo: "servico_concluido",
        titulo: "Serviço Concluído",
        mensagem: "Seu serviço foi concluído com sucesso!",
        link: "/meus-agendamentos",
        dados: { agendamentoId: agendamento._id },
      });

      try {
        // Buscar pet pelo nome do cão
        const pet = await Pet.findOne({
          dono: agendamento.cliente,
          nome: agendamento.cao.nome
        });

        if (pet) {
          // Adicionar vacina ao cartão
          pet.vacinas.push({
            nome: agendamento.servico.especialidade || "Vacina aplicada",
            dataAplicacao: agendamento.data_hora,
            veterinario: agendamento.adestrador.toString(),
            observacoes: `Serviço realizado via PetHub - ${agendamento.servico.descricao || ''}`,
            alertaEnviado: false
          });
          
          await pet.save();
          console.log(`Vacina registrada automaticamente para o pet ${pet.nome}`);
        }
      } catch (error) {
        console.error("Erro ao registrar vacina automaticamente:", error);
        // Não bloqueia a conclusão do agendamento se der erro
      }
    } else if (status === "concluido") {
      // Notificar cliente sobre conclusão de serviço não-vacina
      await criarNotificacao({
        usuario: agendamento.cliente,
        tipo: "servico_concluido",
        titulo: "Serviço Concluído",
        mensagem: "Seu serviço foi concluído com sucesso!",
        link: "/meus-agendamentos",
        dados: { agendamentoId: agendamento._id },
      });
    }

    res.json({
      mensagem: "Status atualizado com sucesso.",
      agendamento,
    });
  } catch (err) {
    res.status(500).json({ erro: "Erro ao atualizar agendamento." });
  }
});

export default router;
