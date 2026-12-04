import { Router } from "express";
import Adestrador from "./model.js";
import User from "../users/model.js";
import { authMiddleware } from "../../middleware/auth.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";

const router = Router();
router.param("id", validarObjectId);

router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.tipo !== "parceiro") {
      return res
        .status(403)
        .json({ erro: "Acesso negado. Apenas parceiros." });
    }

    const {
      especialidades,
      experiencia,
      certificacoes,
      descricao,
      preco_por_hora,
      raio_atendimento,
      disponibilidade,
    } = req.body;

    if (!especialidades || !experiencia || !descricao || !preco_por_hora) {
      return res.status(400).json({ erro: "Campos obrigatórios faltando." });
    }

    const adestradorExiste = await Adestrador.findOne({
      userId: req.user.userId,
    });
    if (adestradorExiste) {
      return res.status(409).json({ erro: "Perfil de parceiro já existe." });
    }

    const novoAdestrador = new Adestrador({
      userId: req.user.userId,
      especialidades,
      experiencia,
      certificacoes,
      descricao,
      preco_por_hora,
      raio_atendimento,
      disponibilidade,
    });

    await novoAdestrador.save();

    // Sincronizar avatar do usuário para o perfil de adestrador
    const user = await User.findById(req.user.userId);
    if (user && user.avatar) {
      novoAdestrador.avatar = user.avatar;
      await novoAdestrador.save();
    }

    res.status(201).json({
      mensagem: "Perfil de parceiro criado com sucesso!",
      adestrador: novoAdestrador,
    });
  } catch (err) {
    console.error("Erro ao criar adestrador:", err);
    res.status(500).json({ erro: "Erro ao criar perfil de parceiro." });
  }
});

router.get("/meu-perfil", authMiddleware, async (req, res) => {
  try {
    if (req.user.tipo !== "parceiro") {
      return res.status(403).json({ erro: "Acesso negado." });
    }

    const adestrador = await Adestrador.findOne({
      userId: req.user.userId,
    }).populate("userId", "nome email telefone endereco avatar");

    if (!adestrador) {
      return res
        .status(404)
        .json({ erro: "Perfil de parceiro não encontrado." });
    }

    res.json(adestrador);
  } catch (err) {
    console.error("Erro ao buscar perfil:", err);
    res.status(500).json({ erro: "Erro ao buscar perfil." });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.tipo !== "parceiro") {
      return res.status(403).json({ erro: "Acesso negado." });
    }

    const adestrador = await Adestrador.findById(req.params.id);
    if (!adestrador) {
      return res.status(404).json({ erro: "Perfil não encontrado." });
    }

    if (adestrador.userId.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ erro: "Você só pode editar seu próprio perfil." });
    }

    const {
      especialidades,
      experiencia,
      certificacoes,
      descricao,
      preco_por_hora,
      raio_atendimento,
      disponibilidade,
    } = req.body;

    if (!especialidades || !experiencia || !descricao || !preco_por_hora) {
      return res.status(400).json({ erro: "Campos obrigatórios faltando." });
    }

    adestrador.especialidades = especialidades;
    adestrador.experiencia = experiencia;
    adestrador.certificacoes = certificacoes;
    adestrador.descricao = descricao;
    adestrador.preco_por_hora = preco_por_hora;
    adestrador.raio_atendimento = raio_atendimento;
    adestrador.disponibilidade = disponibilidade;

    await adestrador.save();

    res.json({
      mensagem: "Perfil atualizado com sucesso!",
      adestrador,
    });
  } catch (err) {
    console.error("Erro ao atualizar perfil:", err);
    res.status(500).json({ erro: "Erro ao atualizar perfil." });
  }
});

router.get("/", async (req, res) => {
  try {
    const {
      especialidade,
      cidade,
      preco_max,
      ordenar = "avaliacao_media",
    } = req.query;

    console.log("Parâmetros recebidos:", {
      especialidade,
      cidade,
      preco_max,
      ordenar,
    });

    let filtro = { ativo: true };

    if (especialidade) {
      filtro.especialidades = { $in: [especialidade] };
    }

    if (preco_max) {
      filtro.preco_por_hora = { $lte: parseFloat(preco_max) };
    }

    console.log("Filtro Adestrador:", filtro);

    let adestradores = await Adestrador.find(filtro)
      .populate("userId", "nome email telefone endereco avatar")
      .sort({ [ordenar]: -1 });

    console.log(
      "Adestradores encontrados antes do filtro:",
      adestradores.length,
    );

    if (cidade) {
      adestradores = adestradores.filter((adestrador) => {
        if (!adestrador.userId || !adestrador.userId.endereco) return false;
        const cidadeAdestrador = adestrador.userId.endereco.cidade;
        return (
          cidadeAdestrador &&
          cidadeAdestrador.toLowerCase().includes(cidade.toLowerCase())
        );
      });
    }

    const adestradoresFiltrados = adestradores.filter((a) => a.userId !== null);

    console.log("Adestradores finais:", adestradoresFiltrados.length);

    res.json(adestradoresFiltrados);
  } catch (err) {
    console.error("Erro ao buscar adestradores:", err);
    res.status(500).json({
      erro: "Erro ao buscar adestradores.",
      detalhes: err.message,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    // Tentar buscar por _id do Adestrador primeiro
    let adestrador = await Adestrador.findById(req.params.id).populate(
      "userId",
      "nome email telefone endereco avatar",
    );

    // Se não encontrar, tentar buscar por userId
    if (!adestrador) {
      adestrador = await Adestrador.findOne({ userId: req.params.id }).populate(
        "userId",
        "nome email telefone endereco avatar",
      );
    }

    if (!adestrador) {
      return res.status(404).json({ erro: "Parceiro não encontrado." });
    }

    if (!adestrador.userId) {
      return res
        .status(404)
        .json({ erro: "Dados do usuário não encontrados." });
    }

    res.json(adestrador);
  } catch (err) {
    console.error("Erro ao buscar parceiro:", err);
    res.status(500).json({ erro: "Erro ao buscar parceiro." });
  }
});

export default router;
