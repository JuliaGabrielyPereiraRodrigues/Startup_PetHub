import { Router } from "express";
import Notificacao from "./model.js";
import { authMiddleware } from "../../middleware/auth.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";

const router = Router();
router.param("id", validarObjectId);

// GET /api/notificacoes - Listar notificações do usuário
router.get("/", authMiddleware, async (req, res) => {
  try {
    const notificacoes = await Notificacao.find({
      usuario: req.user.userId,
    })
      .sort({ criadaEm: -1 })
      .limit(50);

    const naoLidas = await Notificacao.countDocuments({
      usuario: req.user.userId,
      lida: false,
    });

    res.json({
      notificacoes,
      naoLidas,
    });
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao carregar notificações",
      detalhes: error.message,
    });
  }
});

// PATCH /api/notificacoes/:id/ler - Marcar como lida
router.patch("/:id/ler", authMiddleware, async (req, res) => {
  try {
    const notificacao = await Notificacao.findOneAndUpdate(
      {
        _id: req.params.id,
        usuario: req.user.userId,
      },
      { lida: true },
      { new: true }
    );

    if (!notificacao) {
      return res.status(404).json({ erro: "Notificação não encontrada" });
    }

    res.json(notificacao);
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao marcar notificação",
      detalhes: error.message,
    });
  }
});

// PATCH /api/notificacoes/ler-todas - Marcar todas como lidas
router.patch("/ler-todas", authMiddleware, async (req, res) => {
  try {
    await Notificacao.updateMany(
      {
        usuario: req.user.userId,
        lida: false,
      },
      { lida: true }
    );

    res.json({ mensagem: "Todas as notificações foram marcadas como lidas" });
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao marcar notificações",
      detalhes: error.message,
    });
  }
});

// DELETE /api/notificacoes/:id - Excluir notificação
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const notificacao = await Notificacao.findOneAndDelete({
      _id: req.params.id,
      usuario: req.user.userId,
    });

    if (!notificacao) {
      return res.status(404).json({ erro: "Notificação não encontrada" });
    }

    res.json({ mensagem: "Notificação excluída com sucesso" });
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao excluir notificação",
      detalhes: error.message,
    });
  }
});

// Função helper para criar notificação (exportada para uso em outros módulos)
export async function criarNotificacao(dados) {
  try {
    const notificacao = new Notificacao(dados);
    await notificacao.save();
    return notificacao;
  } catch (error) {
    console.error("Erro ao criar notificação:", error);
    return null;
  }
}

export default router;
