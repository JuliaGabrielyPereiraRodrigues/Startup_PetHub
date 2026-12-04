import { Router } from "express";
import Cupom from "./model.js";
import { authMiddleware, requireRole } from "../../middleware/auth.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";

const router = Router();
router.param("id", validarObjectId);

// GET /api/cupons - Listar cupons ativos
router.get("/", async (req, res) => {
  try {
    // Buscar cupons ativos (filtrar por data no backend)
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    const cupons = await Cupom.find({
      ativo: true,
      dataValidade: { $gte: hoje },
    })
      .select("-usos -limiteUsos")
      .sort({ criadoEm: -1 });

    res.json(cupons);
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao carregar cupons", detalhes: error.message });
  }
});

// POST /api/cupons/validar - Validar cupom
router.post("/validar", authMiddleware, async (req, res) => {
  try {
    const { codigo, valorCarrinho } = req.body;

    console.log("🎫 Validando cupom:", { codigo, valorCarrinho });

    if (!codigo) {
      return res.status(400).json({ erro: "Código do cupom é obrigatório" });
    }

    // Buscar cupom (não filtrar por data aqui)
    const cupom = await Cupom.findOne({
      codigo: codigo.toUpperCase(),
      ativo: true,
    });

    console.log("🎫 Cupom encontrado:", cupom ? {
      codigo: cupom.codigo,
      ativo: cupom.ativo,
      dataValidade: cupom.dataValidade,
      usos: cupom.usos,
      limiteUsos: cupom.limiteUsos
    } : "NENHUM");

    if (!cupom) {
      return res.status(404).json({ erro: "Cupom não encontrado ou inativo" });
    }

    // Verificar se está vencido (comparar apenas a data, não hora)
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const validade = new Date(cupom.dataValidade);
    validade.setHours(0, 0, 0, 0);

    console.log("📅 Hoje:", hoje, "Validade:", validade);

    if (validade < hoje) {
      console.log("❌ Cupom vencido!");
      return res.status(404).json({ erro: "Cupom expirado" });
    }

    if (cupom.usos >= cupom.limiteUsos) {
      return res.status(400).json({ erro: "Cupom esgotado" });
    }

    if (valorCarrinho < cupom.valorMinimo) {
      return res.status(400).json({
        erro: `Valor mínimo para este cupom: R$ ${cupom.valorMinimo.toFixed(2)}`,
        valorMinimo: cupom.valorMinimo,
      });
    }

    // Calcular desconto
    let desconto = 0;
    if (cupom.tipo === "porcentagem") {
      desconto = (valorCarrinho * cupom.valor) / 100;
      if (cupom.descontoMaximo && desconto > cupom.descontoMaximo) {
        desconto = cupom.descontoMaximo;
      }
    } else {
      desconto = cupom.valor;
    }

    console.log("🎫 Desconto calculado:", desconto);

    res.json({
      mensagem: "Cupom válido!",
      cupom: {
        codigo: cupom.codigo,
        descricao: cupom.descricao,
        tipo: cupom.tipo,
        valor: cupom.valor,
        desconto: desconto,
        valorFinal: valorCarrinho - desconto,
      },
    });
  } catch (error) {
    console.error("❌ Erro ao validar cupom:", error);
    res
      .status(500)
      .json({ erro: "Erro ao validar cupom", detalhes: error.message });
  }
});

// POST /api/cupons/criar - Criar cupom (parceiros)
router.post("/criar", authMiddleware, requireRole("parceiro"), async (req, res) => {
  try {
    console.log("🎫 Criando cupom. User:", req.user);
    console.log("🎫 Dados recebidos:", req.body);
    
    const {
      codigo,
      descricao,
      tipo,
      valor,
      valorMinimo,
      descontoMaximo,
      limiteUsos,
      dataValidade,
    } = req.body;

    if (!codigo || !descricao || !tipo || !valor || !dataValidade) {
      console.log("❌ Campos obrigatórios faltando:", { codigo, descricao, tipo, valor, dataValidade });
      return res.status(400).json({ erro: "Campos obrigatórios faltando" });
    }

    // Verificar se código já existe
    const cupomExistente = await Cupom.findOne({ 
      codigo: codigo.toUpperCase() 
    });
    
    if (cupomExistente) {
      console.log("❌ Código já existe:", codigo);
      return res.status(400).json({ erro: "Código de cupom já existe" });
    }

    const novoCupom = new Cupom({
      codigo: codigo.toUpperCase(),
      descricao,
      tipo,
      valor: parseFloat(valor),
      valorMinimo: parseFloat(valorMinimo) || 0,
      descontoMaximo: descontoMaximo ? parseFloat(descontoMaximo) : null,
      limiteUsos: parseInt(limiteUsos) || 100,
      dataValidade: new Date(dataValidade + 'T23:59:59'), // Final do dia
      criador: req.user.userId,
      ativo: true,
    });

    console.log("🎫 Cupom a ser salvo:", novoCupom);

    await novoCupom.save();

    console.log("✅ Cupom criado com sucesso! ID:", novoCupom._id);

    res.status(201).json({
      mensagem: "Cupom criado com sucesso!",
      cupom: novoCupom,
    });
  } catch (error) {
    console.error("❌ Erro ao criar cupom:", error);
    res
      .status(500)
      .json({ erro: "Erro ao criar cupom", detalhes: error.message });
  }
});

// GET /api/cupons/meus - Listar cupons do parceiro logado
router.get("/meus", authMiddleware, async (req, res) => {
  try {
    console.log("🎫 Buscando cupons do parceiro:", req.user.userId);
    
    const cupons = await Cupom.find({ criador: req.user.userId })
      .sort({ criadoEm: -1 });
    
    console.log("🎫 Cupons encontrados:", cupons.length);
    cupons.forEach(c => {
      console.log(`  - ${c.codigo}: ativo=${c.ativo}, validade=${c.dataValidade}`);
    });
    
    res.json(cupons);
  } catch (error) {
    console.error("❌ Erro ao buscar cupons:", error);
    res
      .status(500)
      .json({ erro: "Erro ao carregar cupons", detalhes: error.message });
  }
});

// PUT /api/cupons/:id - Atualizar cupom
router.put("/:id", authMiddleware, requireRole("parceiro"), async (req, res) => {
  try {
    console.log("🎫 Atualizando cupom:", req.params.id);
    console.log("🎫 Dados recebidos:", req.body);

    const cupom = await Cupom.findOne({
      _id: req.params.id,
      criador: req.user.userId,
    });

    if (!cupom) {
      return res.status(404).json({ erro: "Cupom não encontrado" });
    }

    const {
      codigo,
      descricao,
      tipo,
      valor,
      valorMinimo,
      descontoMaximo,
      limiteUsos,
      dataValidade,
      ativo,
    } = req.body;

    // Atualizar campos
    if (codigo) cupom.codigo = codigo.toUpperCase();
    if (descricao !== undefined) cupom.descricao = descricao;
    if (tipo) cupom.tipo = tipo;
    if (valor !== undefined) cupom.valor = parseFloat(valor);
    if (valorMinimo !== undefined) cupom.valorMinimo = parseFloat(valorMinimo);
    if (descontoMaximo !== undefined) cupom.descontoMaximo = descontoMaximo ? parseFloat(descontoMaximo) : null;
    if (limiteUsos !== undefined) cupom.limiteUsos = parseInt(limiteUsos);
    if (dataValidade) cupom.dataValidade = new Date(dataValidade + 'T23:59:59');
    if (ativo !== undefined) cupom.ativo = ativo;

    await cupom.save();

    console.log("✅ Cupom atualizado com sucesso!");

    res.json({
      mensagem: "Cupom atualizado com sucesso!",
      cupom,
    });
  } catch (error) {
    console.error("❌ Erro ao atualizar cupom:", error);
    res
      .status(500)
      .json({ erro: "Erro ao atualizar cupom", detalhes: error.message });
  }
});

// DELETE /api/cupons/:id - Deletar cupom
router.delete("/:id", authMiddleware, requireRole("parceiro"), async (req, res) => {
  try {
    const cupom = await Cupom.findOneAndDelete({
      _id: req.params.id,
      criador: req.user.userId,
    });

    if (!cupom) {
      return res.status(404).json({ erro: "Cupom não encontrado" });
    }

    res.json({ mensagem: "Cupom removido com sucesso!" });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao remover cupom", detalhes: error.message });
  }
});

export default router;