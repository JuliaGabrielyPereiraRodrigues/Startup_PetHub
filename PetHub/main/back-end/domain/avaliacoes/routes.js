import { Router } from "express";
import Avaliacao from "./model.js";
import Agendamento from "../agendamentos/model.js";
import Adestrador from "../adestradores/model.js";
import { authMiddleware } from "../../middleware/auth.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";

const router = Router();
router.param("adestradorId", validarObjectId);

router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.tipo !== "cliente") {
      return res.status(403).json({ erro: "Apenas clientes podem avaliar." });
    }

    const { agendamento, nota, comentario, aspectos, recomenda } = req.body;

    if (!agendamento || !nota) {
      return res
        .status(400)
        .json({ erro: "Agendamento e nota são obrigatórios." });
    }

    const agendamentoExiste = await Agendamento.findById(agendamento);
    if (
      !agendamentoExiste ||
      agendamentoExiste.cliente.toString() !== req.user.userId
    ) {
      return res.status(404).json({ erro: "Agendamento não encontrado." });
    }

    if (agendamentoExiste.status !== "concluido") {
      return res
        .status(400)
        .json({ erro: "Agendamento deve estar concluído para avaliar." });
    }

    const avaliacaoExiste = await Avaliacao.findOne({ agendamento });
    if (avaliacaoExiste) {
      return res.status(409).json({ erro: "Agendamento já foi avaliado." });
    }

    const novaAvaliacao = new Avaliacao({
      agendamento,
      cliente: req.user.userId,
      adestrador: agendamentoExiste.adestrador,
      nota,
      comentario,
      aspectos,
      recomenda,
    });

    await novaAvaliacao.save();

    const avaliacoes = await Avaliacao.find({
      adestrador: agendamentoExiste.adestrador,
    });
    const media =
      avaliacoes.reduce((acc, av) => acc + av.nota, 0) / avaliacoes.length;

    await Adestrador.findOne({ userId: agendamentoExiste.adestrador }).then(
      (adestrador) => {
        if (adestrador) {
          adestrador.avaliacao_media = media;
          adestrador.total_avaliacoes = avaliacoes.length;
          return adestrador.save();
        }
      },
    );

    res.status(201).json({
      mensagem: "Avaliação criada com sucesso!",
      avaliacao: novaAvaliacao,
    });
  } catch (err) {
    res.status(500).json({ erro: "Erro ao criar avaliação." });
  }
});

router.get("/adestrador/:adestradorId", async (req, res) => {
  try {
    const avaliacoes = await Avaliacao.find({
      adestrador: req.params.adestradorId,
    })
      .populate("cliente", "nome")
      .sort({ criadoEm: -1 });

    res.json(avaliacoes);
  } catch (err) {
    res.status(500).json({ erro: "Erro ao buscar avaliações." });
  }
});

export default router;
