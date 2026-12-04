import express from "express";
import Servico from "./model.js";
import { authMiddleware, requireRole } from "../../middleware/auth.js";
import { uploadServicos } from "../../middleware/upload.js";
import { validarConteudoArquivo } from "../../middleware/validateFileContent.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";
import { escaparRegex } from "../../middleware/sanitize.js";

const router = express.Router();
router.param("id", validarObjectId);

// GET /api/servicos
router.get("/", async (req, res) => {
  try {
    const { q, limit = 20 } = req.query;
    const filter = {};
    if (q) filter.$or = [
      { titulo: { $regex: escaparRegex(q), $options: "i" } },
      { descricao: { $regex: escaparRegex(q), $options: "i" } },
    ];
    const servicos = await Servico.find(filter).limit(parseInt(limit, 10));
    res.json(servicos);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// GET /api/servicos/parceiro/meus - Listar serviços do parceiro logado
// (precisa vir antes de /:id)
router.get("/parceiro/meus", authMiddleware, async (req, res) => {
  try {
    const servicos = await Servico.find({ criador: req.user.userId }).sort({
      criadoEm: -1,
    });
    res.json(servicos);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// GET /api/servicos/:id
router.get("/:id", async (req, res) => {
  try {
    const s = await Servico.findById(req.params.id).populate("criador", "nome email telefone");
    if (!s) return res.status(404).json({ erro: "Serviço não encontrado" });
    res.json(s);
  } catch (err) {
    console.error("Erro ao buscar serviço:", err);
    res.status(500).json({ erro: err.message });
  }
});

// POST /api/servicos - criar novo serviço (com upload de imagem)
router.post(
  "/",
  authMiddleware,
  requireRole("parceiro"),
  uploadServicos.single("imagem"),
  validarConteudoArquivo,
  async (req, res) => {
  try {
    let { titulo, preco, descricao, duracao, imagem, criador } = req.body;
    
    preco = parseFloat(preco);
    duracao = parseInt(duracao, 10) || 60;
    
    // Validações básicas
    if (!titulo || !preco) {
      return res.status(400).json({ 
        erro: "Título, preço e criador são obrigatórios" 
      });
    }
    
    if (typeof preco !== 'number' || isNaN(preco) || preco <= 0) {
      return res.status(400).json({ 
        erro: "Preço deve ser um número maior que 0" 
      });
    }

    let imagemFinal = imagem;
    if (req.file) {
      imagemFinal = `${req.protocol}://${req.get("host")}/uploads/servicos/${req.file.filename}`;
    }

    const novoServico = new Servico({
      titulo,
      preco,
      descricao,
      duracao: duracao || 60,
      imagem: imagemFinal,
      criador: req.user.userId
    });

    await novoServico.save();
    res.status(201).json(novoServico);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// PUT /api/servicos/:id - atualizar serviço (com upload de imagem)
router.put(
  "/:id",
  authMiddleware,
  requireRole("parceiro"),
  uploadServicos.single("imagem"),
  validarConteudoArquivo,
  async (req, res) => {
  try {
    const existente = await Servico.findById(req.params.id);
    if (!existente) {
      return res.status(404).json({ erro: "Serviço não encontrado" });
    }
    if (existente.criador?.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Você só pode editar seus próprios serviços" });
    }

    let { titulo, preco, descricao, duracao, imagem } = req.body;
    
    if (preco !== undefined && preco !== "") preco = parseFloat(preco);
    if (duracao !== undefined && duracao !== "") duracao = parseInt(duracao, 10);
    
    if (preco && (typeof preco !== 'number' || isNaN(preco) || preco <= 0)) {
      return res.status(400).json({ 
        erro: "Preço deve ser um número maior que 0" 
      });
    }

    let imagemFinal = imagem;
    if (req.file) {
      imagemFinal = `${req.protocol}://${req.get("host")}/uploads/servicos/${req.file.filename}`;
    }

    const servicoAtualizado = await Servico.findByIdAndUpdate(
      req.params.id,
      { 
        ...(titulo && { titulo }),
        ...(preco && { preco }),
        ...(descricao !== undefined && { descricao }),
        ...(duracao && { duracao }),
        ...(imagemFinal && { imagem: imagemFinal })
      },
      { new: true, runValidators: true }
    );

    if (!servicoAtualizado) {
      return res.status(404).json({ erro: "Serviço não encontrado" });
    }

    res.json(servicoAtualizado);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// DELETE /api/servicos/:id - remover serviço
router.delete("/:id", authMiddleware, requireRole("parceiro"), async (req, res) => {
  try {
    const servico = await Servico.findById(req.params.id);
    if (!servico) {
      return res.status(404).json({ erro: "Serviço não encontrado" });
    }
    if (servico.criador?.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Você só pode remover seus próprios serviços" });
    }

    await servico.deleteOne();

    res.json({ mensagem: "Serviço removido com sucesso" });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

export default router;
