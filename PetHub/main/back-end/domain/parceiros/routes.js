import { Router } from "express";
import Parceiro from "./model.js";
import { escaparRegex } from "../../middleware/sanitize.js";

const router = Router();

// GET /api/parceiros - Listar parceiros ativos
router.get("/", async (req, res) => {
  try {
    const { tipo, cidade, busca } = req.query;
    
    const filter = { ativo: true };
    
    if (tipo) filter.tipo = tipo;
    if (cidade) filter["endereco.cidade"] = new RegExp(escaparRegex(cidade), "i");
    if (busca) {
      filter.$or = [
        { nome: new RegExp(escaparRegex(busca), "i") },
        { descricao: new RegExp(escaparRegex(busca), "i") },
        { servicos: new RegExp(escaparRegex(busca), "i") },
      ];
    }

    const parceiros = await Parceiro.find(filter)
      .sort({ destaque: -1, avaliacao: -1 })
      .limit(50);

    res.json(parceiros);
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao carregar parceiros", detalhes: error.message });
  }
});

// GET /api/parceiros/clube/descontos - Parceiros com desconto do clube
// (precisa vir antes de /:id)
router.get("/clube/descontos", async (req, res) => {
  try {
    const parceiros = await Parceiro.find({
      ativo: true,
      "descontoClube.ativo": true,
    }).sort({ "descontoClube.porcentagem": -1 });

    res.json(parceiros);
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao carregar descontos", detalhes: error.message });
  }
});

// GET /api/parceiros/:id - Ver parceiro específico
router.get("/:id", async (req, res) => {
  try {
    const parceiro = await Parceiro.findById(req.params.id);

    if (!parceiro) {
      return res.status(404).json({ erro: "Parceiro não encontrado" });
    }

    res.json(parceiro);
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao carregar parceiro", detalhes: error.message });
  }
});

export default router;