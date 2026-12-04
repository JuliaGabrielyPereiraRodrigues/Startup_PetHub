import { Router } from "express";
import Carrinho from "./model.js";
import Produto from "../produtos/model.js";
import { authMiddleware } from "../../middleware/auth.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";

const router = Router();
router.param("itemId", validarObjectId);

// GET /api/carrinho - Obter carrinho do usuário
router.get("/", authMiddleware, async (req, res) => {
  try {
    let carrinho = await Carrinho.findOne({ usuario: req.user.userId })
      .populate("itens.produto");

    if (!carrinho) {
      carrinho = await Carrinho.create({
        usuario: req.user.userId,
        itens: [],
      });
    }

    res.json(carrinho);
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao carregar carrinho", detalhes: error.message });
  }
});

// POST /api/carrinho/adicionar - Adicionar produto ao carrinho
router.post("/adicionar", authMiddleware, async (req, res) => {
  try {
    const { produtoId, quantidade = 1 } = req.body;

    if (!produtoId) {
      return res.status(400).json({ erro: "ID do produto é obrigatório" });
    }

    const produto = await Produto.findById(produtoId);
    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado" });
    }

    if (produto.estoque < quantidade) {
      return res.status(400).json({ erro: "Estoque insuficiente" });
    }

    let carrinho = await Carrinho.findOne({ usuario: req.user.userId });

    if (!carrinho) {
      carrinho = new Carrinho({
        usuario: req.user.userId,
        itens: [],
      });
    }

    const itemExistente = carrinho.itens.find(
      (item) => item.produto.toString() === produtoId
    );

    if (itemExistente) {
      if (produto.estoque < itemExistente.quantidade + quantidade) {
        return res.status(400).json({ erro: "Estoque insuficiente" });
      }
      itemExistente.quantidade += quantidade;
    } else {
      carrinho.itens.push({
        produto: produtoId,
        quantidade,
        preco: produto.preco,
      });
    }

    await carrinho.save();
    await carrinho.populate("itens.produto");

    res.json({
      mensagem: "Produto adicionado ao carrinho!",
      carrinho,
    });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao adicionar ao carrinho", detalhes: error.message });
  }
});

// PUT /api/carrinho/atualizar/:itemId - Atualizar quantidade
router.put("/atualizar/:itemId", authMiddleware, async (req, res) => {
  try {
    const { quantidade } = req.body;
    const { itemId } = req.params;

    if (!quantidade || quantidade < 1) {
      return res.status(400).json({ erro: "Quantidade inválida" });
    }

    const carrinho = await Carrinho.findOne({ usuario: req.user.userId });
    if (!carrinho) {
      return res.status(404).json({ erro: "Carrinho não encontrado" });
    }

    const item = carrinho.itens.id(itemId);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado no carrinho" });
    }

    const produto = await Produto.findById(item.produto);
    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado" });
    }

    if (produto.estoque < quantidade) {
      return res.status(400).json({ erro: "Estoque insuficiente" });
    }

    item.quantidade = quantidade;
    await carrinho.save();
    await carrinho.populate("itens.produto");

    res.json({
      mensagem: "Quantidade atualizada!",
      carrinho,
    });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao atualizar carrinho", detalhes: error.message });
  }
});

// DELETE /api/carrinho/remover/:itemId - Remover item
router.delete("/remover/:itemId", authMiddleware, async (req, res) => {
  try {
    const { itemId } = req.params;

    const carrinho = await Carrinho.findOne({ usuario: req.user.userId });
    if (!carrinho) {
      return res.status(404).json({ erro: "Carrinho não encontrado" });
    }

    carrinho.itens = carrinho.itens.filter(
      (item) => item._id.toString() !== itemId
    );

    await carrinho.save();
    await carrinho.populate("itens.produto");

    res.json({
      mensagem: "Item removido do carrinho!",
      carrinho,
    });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao remover item", detalhes: error.message });
  }
});

// DELETE /api/carrinho/limpar - Limpar carrinho
router.delete("/limpar", authMiddleware, async (req, res) => {
  try {
    const carrinho = await Carrinho.findOne({ usuario: req.user.userId });
    if (!carrinho) {
      return res.status(404).json({ erro: "Carrinho não encontrado" });
    }

    carrinho.itens = [];
    await carrinho.save();

    res.json({
      mensagem: "Carrinho limpo com sucesso!",
      carrinho,
    });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao limpar carrinho", detalhes: error.message });
  }
});

export default router;