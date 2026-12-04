import { Router } from "express";
import Mensagem from "./model.js";
import Agendamento from "../agendamentos/model.js";
import Pedido from "../pedidos/model.js";
import { authMiddleware } from "../../middleware/auth.js";
import { uploadChat } from "../../middleware/upload.js";
import { validarConteudoArquivo } from "../../middleware/validateFileContent.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";

const router = Router();
router.param("agendamentoId", validarObjectId);
router.param("pedidoId", validarObjectId);

router.post(
  "/",
  authMiddleware,
  uploadChat.single("arquivo"),
  validarConteudoArquivo,
  async (req, res) => {
  try {
    const { agendamentoId, pedidoId, destinatario, conteudo, tipo = "texto" } = req.body;

    // Validar que pelo menos um ID foi fornecido
    if (!agendamentoId && !pedidoId) {
      return res.status(400).json({ erro: "agendamentoId ou pedidoId é obrigatório" });
    }

    // Verificar permissões
    if (agendamentoId) {
      const agendamento = await Agendamento.findById(agendamentoId);
      if (!agendamento) {
        return res.status(404).json({ erro: "Agendamento não encontrado" });
      }

      const isParticipante =
        agendamento.cliente.toString() === req.user.userId ||
        agendamento.adestrador.toString() === req.user.userId;

      if (!isParticipante) {
        return res.status(403).json({ erro: "Acesso negado" });
      }
    }

    if (pedidoId) {
      const pedido = await Pedido.findById(pedidoId).populate("itens.produto");
      if (!pedido) {
        return res.status(404).json({ erro: "Pedido não encontrado" });
      }

      // Verificar se usuário é o cliente do pedido ou dono de algum produto
      const isCliente = pedido.usuario.toString() === req.user.userId;
      const produtos = await import("../produtos/model.js").then(m => m.default);
      const produtosIds = pedido.itens.map(item => item.produto._id);
      const produtosDoParceiro = await produtos.find({
        _id: { $in: produtosIds },
        criador: req.user.userId
      });
      
      const isParceiro = produtosDoParceiro.length > 0;

      if (!isCliente && !isParceiro) {
        return res.status(403).json({ erro: "Acesso negado" });
      }
    }

    const dadosMensagem = {
      remetente: req.user.userId,
      destinatario,
      conteudo,
      tipo,
    };

    if (agendamentoId) dadosMensagem.agendamentoId = agendamentoId;
    if (pedidoId) dadosMensagem.pedidoId = pedidoId;

    if (req.file) {
      dadosMensagem.arquivo = {
        nome: req.file.originalname,
        url: `/uploads/chat/${req.file.filename}`,
        tipo: req.file.mimetype,
      };
    }

    const novaMensagem = new Mensagem(dadosMensagem);
    await novaMensagem.save();

    const mensagemPopulada = await Mensagem.findById(novaMensagem._id)
      .populate("remetente", "nome email")
      .populate("destinatario", "nome email");

    res.status(201).json(mensagemPopulada);
  } catch (err) {
    console.error("Erro ao enviar mensagem:", err);
    res.status(500).json({ erro: "Erro ao enviar mensagem" });
  }
});

router.get("/conversa/:agendamentoId", authMiddleware, async (req, res) => {
  try {
    const { agendamentoId } = req.params;

    const agendamento = await Agendamento.findById(agendamentoId);
    if (!agendamento) {
      return res.status(404).json({ erro: "Agendamento não encontrado" });
    }

    const isParticipante =
      agendamento.cliente.toString() === req.user.userId ||
      agendamento.adestrador.toString() === req.user.userId;

    if (!isParticipante) {
      return res.status(403).json({ erro: "Acesso negado" });
    }

    const mensagens = await Mensagem.find({ agendamentoId })
      .populate("remetente", "nome email")
      .populate("destinatario", "nome email")
      .sort({ dataEnvio: 1 });

    res.json(mensagens);
  } catch (err) {
    console.error("Erro ao buscar conversa:", err);
    res.status(500).json({ erro: "Erro ao buscar mensagens" });
  }
});

// Nova rota para buscar mensagens de pedido
router.get("/conversa/pedido/:pedidoId", authMiddleware, async (req, res) => {
  try {
    const { pedidoId } = req.params;

    const pedido = await Pedido.findById(pedidoId).populate("itens.produto");
    if (!pedido) {
      return res.status(404).json({ erro: "Pedido não encontrado" });
    }

    // Verificar permissões
    const isCliente = pedido.usuario.toString() === req.user.userId;
    const produtos = await import("../produtos/model.js").then(m => m.default);
    const produtosIds = pedido.itens.map(item => item.produto._id);
    const produtosDoParceiro = await produtos.find({
      _id: { $in: produtosIds },
      criador: req.user.userId
    });
    
    const isParceiro = produtosDoParceiro.length > 0;

    if (!isCliente && !isParceiro) {
      return res.status(403).json({ erro: "Acesso negado" });
    }

    const mensagens = await Mensagem.find({ pedidoId })
      .populate("remetente", "nome email")
      .populate("destinatario", "nome email")
      .sort({ dataEnvio: 1 });

    res.json(mensagens);
  } catch (err) {
    console.error("Erro ao buscar conversa do pedido:", err);
    res.status(500).json({ erro: "Erro ao buscar mensagens" });
  }
});

router.patch("/marcar-como-lida", authMiddleware, async (req, res) => {
  try {
    const { agendamentoId, remetente } = req.body;

    await Mensagem.updateMany(
      {
        agendamentoId,
        remetente,
        destinatario: req.user.userId,
        visualizada: false,
      },
      { visualizada: true },
    );

    res.sendStatus(200);
  } catch (err) {
    console.error("Erro ao marcar mensagens como lidas:", err);
    res.status(500).json({ erro: "Erro ao marcar como lidas" });
  }
});

export default router;
