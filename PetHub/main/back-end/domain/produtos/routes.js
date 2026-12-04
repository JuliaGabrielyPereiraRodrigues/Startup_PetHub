import express from "express";
import Produto from "./model.js";
import { authMiddleware, requireRole } from "../../middleware/auth.js";
import { uploadProdutos } from "../../middleware/upload.js";
import { validarConteudoArquivo } from "../../middleware/validateFileContent.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";
import { escaparRegex } from "../../middleware/sanitize.js";

const router = express.Router();
router.param("id", validarObjectId);

// GET /api/produtos - list produtos, optional ?q & ?categoria
router.get("/", async (req, res) => {
  try {
    const { q, categoria, limit = 20 } = req.query;
    const filter = {};
    if (categoria) filter.categoria = categoria;
    if (q) filter.$or = [
      { nome: { $regex: escaparRegex(q), $options: "i" } },
      { descricao: { $regex: escaparRegex(q), $options: "i" } },
    ];

    const produtos = await Produto.find(filter).limit(parseInt(limit, 10));
    res.json(produtos);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// GET /api/produtos/parceiro/meus - Listar produtos do parceiro logado
// (precisa vir antes de /:id para não ser interpretado como um ID)
router.get("/parceiro/meus", authMiddleware, async (req, res) => {
  try {
    const produtos = await Produto.find({ criador: req.user.userId }).sort({
      criadoEm: -1,
    });
    res.json(produtos);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// GET /api/produtos/:id
router.get("/:id", async (req, res) => {
  try {
    const p = await Produto.findById(req.params.id);
    if (!p) return res.status(404).json({ erro: "Produto não encontrado" });
    res.json(p);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// POST /api/produtos - criar novo produto (com upload de imagem)
router.post(
  "/",
  authMiddleware,
  requireRole("parceiro"),
  uploadProdutos.single("imagem"),
  validarConteudoArquivo,
  async (req, res) => {
  try {
    let { nome, categoria, preco, descricao, estoque, imagem, avaliacao, criador } = req.body;
    
    // Converter strings numéricas para números (vêm assim do FormData)
    preco = parseFloat(preco);
    estoque = parseInt(estoque, 10) || 0;
    
    // Validações básicas
    if (!nome || !categoria || !preco) {
      return res.status(400).json({ 
        erro: "Nome, categoria, preço e criador são obrigatórios" 
      });
    }
    
    if (typeof preco !== 'number' || isNaN(preco) || preco <= 0) {
      return res.status(400).json({ 
        erro: "Preço deve ser um número maior que 0" 
      });
    }
    
    // Verificar se já existe
    const existe = await Produto.findOne({ nome: nome.trim() });
    if (existe) {
      return res.status(400).json({ 
        erro: "Já existe um produto com esse nome" 
      });
    }
    
    // Determinar URL da imagem: arquivo enviado ou URL fornecida
    let imagemFinal = imagem;
    if (req.file) {
      imagemFinal = `${req.protocol}://${req.get("host")}/uploads/produtos/${req.file.filename}`;
    }
    
    const novoProduto = new Produto({
      nome: nome.trim(),
      categoria,
      preco,
      descricao,
      estoque: estoque || 0,
      imagem: imagemFinal,
      avaliacao: avaliacao || 0,
      criador: req.user.userId,
    });
    
    await novoProduto.save();
    res.status(201).json(novoProduto);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// PUT /api/produtos/:id - atualizar produto (com upload de imagem)
router.put(
  "/:id",
  authMiddleware,
  requireRole("parceiro"),
  uploadProdutos.single("imagem"),
  validarConteudoArquivo,
  async (req, res) => {
  try {
    const existente = await Produto.findById(req.params.id);
    if (!existente) {
      return res.status(404).json({ erro: "Produto não encontrado" });
    }
    if (existente.criador?.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Você só pode editar seus próprios produtos" });
    }

    let { nome, categoria, preco, descricao, estoque, imagem, avaliacao } = req.body;
    
    // Converter strings numéricas para números (vêm assim do FormData)
    if (preco !== undefined && preco !== "") preco = parseFloat(preco);
    if (estoque !== undefined && estoque !== "") estoque = parseInt(estoque, 10);
    
    // Validações se enviados
    if (preco !== undefined && (typeof preco !== 'number' || isNaN(preco) || preco <= 0)) {
      return res.status(400).json({ 
        erro: "Preço deve ser um número maior que 0" 
      });
    }
    
    if (estoque !== undefined && (typeof estoque !== 'number' || estoque < 0)) {
      return res.status(400).json({ 
        erro: "Estoque não pode ser negativo" 
      });
    }
    
    // Determinar URL da imagem: arquivo enviado ou URL fornecida
    let imagemFinal = imagem;
    if (req.file) {
      imagemFinal = `${req.protocol}://${req.get("host")}/uploads/produtos/${req.file.filename}`;
    }
    
    const produtoAtualizado = await Produto.findByIdAndUpdate(
      req.params.id,
      {
        ...(nome && { nome: nome.trim() }),
        ...(categoria && { categoria }),
        ...(preco && { preco }),
        ...(descricao !== undefined && { descricao }),
        ...(estoque !== undefined && { estoque }),
        ...(imagemFinal && { imagem: imagemFinal }),
        ...(avaliacao !== undefined && { avaliacao }),
      },
      { new: true, runValidators: true }
    );
    
    if (!produtoAtualizado) {
      return res.status(404).json({ erro: "Produto não encontrado" });
    }
    
    res.json(produtoAtualizado);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// DELETE /api/produtos/:id - deletar produto
router.delete("/:id", authMiddleware, requireRole("parceiro"), async (req, res) => {
  try {
    const produto = await Produto.findById(req.params.id);
    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado" });
    }
    if (produto.criador?.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Você só pode excluir seus próprios produtos" });
    }

    const produtoDeletado = await produto.deleteOne();

    if (!produtoDeletado) {
      return res.status(404).json({ erro: "Produto não encontrado" });
    }
    
    res.json({ 
      mensagem: "Produto deletado com sucesso",
      produto: produtoDeletado 
    });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

export default router;
