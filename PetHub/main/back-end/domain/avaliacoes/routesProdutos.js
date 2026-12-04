import { Router } from "express";
import AvaliacaoProduto from "./modelProduto.js";
import Produto from "../produtos/model.js";
import Pedido from "../pedidos/model.js";
import { authMiddleware } from "../../middleware/auth.js";

const router = Router();

// POST /api/avaliacoes-produtos - Criar avaliação de produto
router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.tipo !== "cliente") {
      return res.status(403).json({ erro: "Apenas clientes podem avaliar produtos" });
    }

    const { produtoId, nota, comentario } = req.body;

    if (!produtoId || !nota) {
      return res.status(400).json({ erro: "Produto e nota são obrigatórios" });
    }

    if (nota < 1 || nota > 5) {
      return res.status(400).json({ erro: "Nota deve ser entre 1 e 5" });
    }

    // Verificar se o produto existe
    const produto = await Produto.findById(produtoId);
    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado" });
    }

    console.log("🔍 Verificando se cliente comprou produto:", {
      userId: req.user.userId,
      produtoId,
    });

    // Verificar se cliente já comprou o produto (campo correto é 'usuario')
    const pedidoComprado = await Pedido.findOne({
      usuario: req.user.userId,
      "itens.produto": produtoId,
      status: "entregue",
    });

    console.log("🔍 Pedido encontrado:", pedidoComprado ? "SIM" : "NÃO");

    if (!pedidoComprado) {
      return res.status(403).json({ 
        erro: "Você precisa ter comprado este produto para avaliá-lo" 
      });
    }

    // Verificar se já avaliou
    const avaliacaoExistente = await AvaliacaoProduto.findOne({
      produto: produtoId,
      cliente: req.user.userId,
    });

    if (avaliacaoExistente) {
      // Atualizar avaliação existente
      avaliacaoExistente.nota = nota;
      avaliacaoExistente.comentario = comentario || "";
      await avaliacaoExistente.save();

      // Recalcular média
      await recalcularMediaProduto(produtoId);

      return res.json({
        mensagem: "Avaliação atualizada com sucesso!",
        avaliacao: avaliacaoExistente,
      });
    }

    // Criar nova avaliação
    const novaAvaliacao = new AvaliacaoProduto({
      produto: produtoId,
      cliente: req.user.userId,
      nota,
      comentario: comentario || "",
    });

    await novaAvaliacao.save();

    // Recalcular média do produto
    await recalcularMediaProduto(produtoId);

    res.status(201).json({
      mensagem: "Avaliação criada com sucesso!",
      avaliacao: novaAvaliacao,
    });
  } catch (error) {
    console.error("Erro ao criar avaliação:", error);
    res.status(500).json({ erro: "Erro ao criar avaliação", detalhes: error.message });
  }
});

// GET /api/avaliacoes-produtos/minha/:produtoId - Verificar se cliente já avaliou
// (precisa vir antes de /:produtoId)
router.get("/minha/:produtoId", authMiddleware, async (req, res) => {
  try {
    const avaliacao = await AvaliacaoProduto.findOne({
      produto: req.params.produtoId,
      cliente: req.user.userId,
    });

    res.json(avaliacao || null);
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao buscar avaliação", detalhes: error.message });
  }
});

// GET /api/avaliacoes-produtos/:produtoId - Listar avaliações de um produto
router.get("/:produtoId", async (req, res) => {
  try {
    const avaliacoes = await AvaliacaoProduto.find({ produto: req.params.produtoId })
      .populate("cliente", "nome")
      .sort({ criadoEm: -1 });

    res.json(avaliacoes);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao buscar avaliações", detalhes: error.message });
  }
});

// Função auxiliar para recalcular média de avaliações
async function recalcularMediaProduto(produtoId) {
  const avaliacoes = await AvaliacaoProduto.find({ produto: produtoId });
  
  if (avaliacoes.length === 0) {
    await Produto.findByIdAndUpdate(produtoId, { avaliacao: 0 });
    return;
  }

  const somaNotas = avaliacoes.reduce((acc, av) => acc + av.nota, 0);
  const media = somaNotas / avaliacoes.length;

  await Produto.findByIdAndUpdate(produtoId, { 
    avaliacao: parseFloat(media.toFixed(1)) 
  });
}

export default router;
