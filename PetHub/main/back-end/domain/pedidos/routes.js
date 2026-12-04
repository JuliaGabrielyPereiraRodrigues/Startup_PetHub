import { Router } from "express";
import Pedido from "./model.js";
import Carrinho from "../carrinho/model.js";
import Produto from "../produtos/model.js";
import Cupom from "../cupons/model.js";
import { authMiddleware } from "../../middleware/auth.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";
import { criarNotificacao } from "../notificacoes/routes.js";

const router = Router();
router.param("id", validarObjectId);

// GET /api/pedidos - Listar pedidos do usuário
router.get("/", authMiddleware, async (req, res) => {
  try {
    console.log("📦 Buscando pedidos para usuário:", req.user.userId);
    
    const pedidos = await Pedido.find({ usuario: req.user.userId })
      .populate("itens.produto")
      .populate("cupomAplicado")
      .sort({ criadoEm: -1 });

    console.log("📦 Pedidos encontrados:", pedidos.length);

    res.json(pedidos);
  } catch (error) {
    console.error("❌ Erro ao buscar pedidos:", error);
    res
      .status(500)
      .json({ erro: "Erro ao carregar pedidos", detalhes: error.message });
  }
});

// GET /api/pedidos/parceiro/todos - Listar pedidos de produtos do parceiro
// (precisa vir antes de /:id)
router.get("/parceiro/todos", authMiddleware, async (req, res) => {
  try {
    if (req.user.tipo !== "parceiro") {
      return res.status(403).json({ erro: "Acesso apenas para parceiros" });
    }

    const produtos = await Produto.find({ criador: req.user.userId });
    const produtosIds = produtos.map((p) => p._id);

    const pedidos = await Pedido.find({ "itens.produto": { $in: produtosIds } })
      .populate("itens.produto")
      .populate("usuario", "nome email telefone")
      .populate("cupomAplicado")
      .sort({ criadoEm: -1 });

    res.json(pedidos);
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao carregar pedidos",
      detalhes: error.message,
    });
  }
});

// GET /api/pedidos/:id - Ver pedido específico
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id)
      .populate("itens.produto")
      .populate("cupomAplicado")
      .populate("usuario", "nome email telefone");

    if (!pedido) {
      return res.status(404).json({ erro: "Pedido não encontrado" });
    }

    // Verificar se o pedido pertence ao usuário
    if (pedido.usuario._id.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Acesso negado" });
    }

    res.json(pedido);
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao carregar pedido", detalhes: error.message });
  }
});

// POST /api/pedidos/criar - Criar pedido a partir do carrinho
router.post("/criar", authMiddleware, async (req, res) => {
  try {
    const { endereco, metodoPagamento, cupomCodigo, observacoes } = req.body;

    if (!endereco || !metodoPagamento) {
      return res
        .status(400)
        .json({ erro: "Endereço e método de pagamento são obrigatórios" });
    }

    // Buscar carrinho
    const carrinho = await Carrinho.findOne({ usuario: req.user.userId })
      .populate("itens.produto");

    if (!carrinho || carrinho.itens.length === 0) {
      return res.status(400).json({ erro: "Carrinho vazio" });
    }

    // Validar estoque
    for (const item of carrinho.itens) {
      const produto = await Produto.findById(item.produto._id);
      if (!produto) {
        return res
          .status(404)
          .json({ erro: `Produto ${item.produto.nome} não encontrado` });
      }
      if (produto.estoque < item.quantidade) {
        return res.status(400).json({
          erro: `Estoque insuficiente para ${produto.nome}`,
        });
      }
    }

    // Calcular subtotal
    let subtotal = carrinho.total;
    let desconto = 0;
    let cupomAplicado = null;

    // Aplicar cupom se fornecido
    if (cupomCodigo) {
      const cupom = await Cupom.findOne({
        codigo: cupomCodigo.toUpperCase(),
        ativo: true,
        dataValidade: { $gte: new Date() },
      });

      if (cupom) {
        if (cupom.usos >= cupom.limiteUsos) {
          return res.status(400).json({ erro: "Cupom esgotado" });
        }

        if (subtotal < cupom.valorMinimo) {
          return res.status(400).json({
            erro: `Valor mínimo do cupom: R$ ${cupom.valorMinimo.toFixed(2)}`,
          });
        }

        // Calcular desconto
        if (cupom.tipo === "porcentagem") {
          desconto = (subtotal * cupom.valor) / 100;
          if (cupom.descontoMaximo && desconto > cupom.descontoMaximo) {
            desconto = cupom.descontoMaximo;
          }
        } else {
          desconto = cupom.valor;
        }

        cupomAplicado = cupom._id;

        // Incrementar uso do cupom
        cupom.usos += 1;
        await cupom.save();
      }
    }

    const frete = subtotal >= 100 ? 0 : 15; // Frete grátis acima de R$ 100
    const total = subtotal - desconto + frete;

    // Criar pedido
    const novoPedido = new Pedido({
      usuario: req.user.userId,
      itens: carrinho.itens.map((item) => ({
        produto: item.produto._id,
        nome: item.produto.nome,
        preco: item.preco,
        quantidade: item.quantidade,
        subtotal: item.preco * item.quantidade,
      })),
      endereco,
      pagamento: {
        metodo: metodoPagamento,
        status: "pendente",
      },
      status: "pendente",
      subtotal,
      desconto,
      frete,
      total,
      cupomAplicado,
      observacoes,
    });

    await novoPedido.save();

    // Atualizar estoque dos produtos
    for (const item of carrinho.itens) {
      await Produto.findByIdAndUpdate(item.produto._id, {
        $inc: { estoque: -item.quantidade },
      });
    }

    // Limpar carrinho
    carrinho.itens = [];
    await carrinho.save();

    // Popular dados para retorno
    await novoPedido.populate("itens.produto");
    await novoPedido.populate("cupomAplicado");

    // Notificar cliente sobre pedido criado
    await criarNotificacao({
      usuario: req.user.userId,
      tipo: "novo_pedido",
      titulo: "Pedido Criado",
      mensagem: `Seu pedido #${novoPedido._id.toString().substring(0, 8)} foi criado com sucesso!`,
      link: "/meus-agendamentos",
      dados: { pedidoId: novoPedido._id },
    });

    // Notificar parceiro responsável pelos produtos (se houver um único parceiro)
    // Aqui você pode adicionar lógica para notificar parceiros se os produtos tiverem essa referência

    res.status(201).json({
      mensagem: "Pedido criado com sucesso!",
      pedido: novoPedido,
    });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao criar pedido", detalhes: error.message });
  }
});

// PUT /api/pedidos/:id/cancelar - Cancelar pedido
router.put("/:id/cancelar", authMiddleware, async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id);

    if (!pedido) {
      return res.status(404).json({ erro: "Pedido não encontrado" });
    }

    if (pedido.usuario.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Acesso negado" });
    }

    if (["enviado", "entregue", "cancelado"].includes(pedido.status)) {
      return res.status(400).json({
        erro: "Não é possível cancelar pedidos enviados, entregues ou já cancelados",
      });
    }

    // Devolver estoque
    for (const item of pedido.itens) {
      await Produto.findByIdAndUpdate(item.produto, {
        $inc: { estoque: item.quantidade },
      });
    }

    pedido.status = "cancelado";
    pedido.pagamento.status = "estornado";
    await pedido.save();

    res.json({
      mensagem: "Pedido cancelado com sucesso!",
      pedido,
    });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao cancelar pedido", detalhes: error.message });
  }
});

// PATCH /api/pedidos/:id/status - Atualizar status do pedido (PARCEIRO)
router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status, rastreio } = req.body;

    if (req.user.tipo !== "parceiro") {
      return res.status(403).json({ erro: "Acesso apenas para parceiros" });
    }

    const pedido = await Pedido.findById(req.params.id)
      .populate("usuario")
      .populate("itens.produto");

    if (!pedido) {
      return res.status(404).json({ erro: "Pedido não encontrado" });
    }

    // O parceiro só pode alterar pedidos que contenham produtos dele.
    const idsProdutos = pedido.itens
      .map((item) => item.produto?._id)
      .filter(Boolean);
    const produtosDoParceiro = await Produto.countDocuments({
      _id: { $in: idsProdutos },
      criador: req.user.userId,
    });

    if (produtosDoParceiro === 0) {
      return res
        .status(403)
        .json({ erro: "Você só pode atualizar pedidos com produtos seus" });
    }

    // Validar status
    const statusValidos = ["pendente", "confirmado", "preparando", "enviado", "entregue", "cancelado"];
    if (!statusValidos.includes(status)) {
      return res.status(400).json({ erro: "Status inválido" });
    }

    pedido.status = status;

    if (rastreio) {
      pedido.rastreio = rastreio;
    }

    await pedido.save();

    // Criar notificações baseadas no status
    let mensagemNotificacao = "";
    let tipoNotificacao = "pedido_atualizado";

    if (status === "confirmado") {
      mensagemNotificacao = "Seu pedido foi confirmado e está sendo preparado!";
    } else if (status === "preparando") {
      mensagemNotificacao = "Seu pedido está sendo preparado para envio!";
    } else if (status === "enviado") {
      mensagemNotificacao = `Seu pedido foi enviado! ${rastreio?.codigo ? `Código de rastreio: ${rastreio.codigo}` : ''}`;
    } else if (status === "entregue") {
      mensagemNotificacao = "Seu pedido foi entregue com sucesso!";
      tipoNotificacao = "pedido_entregue";
    } else if (status === "cancelado") {
      mensagemNotificacao = "Seu pedido foi cancelado.";
    }

    if (mensagemNotificacao) {
      await criarNotificacao({
        usuario: pedido.usuario._id,
        tipo: tipoNotificacao,
        titulo: `Pedido #${pedido._id.toString().substring(0, 8)}`,
        mensagem: mensagemNotificacao,
        link: "/meus-agendamentos",
        dados: { pedidoId: pedido._id },
      });
    }

    res.json({
      mensagem: "Status do pedido atualizado com sucesso!",
      pedido,
    });
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao atualizar pedido",
      detalhes: error.message
    });
  }
});

export default router;