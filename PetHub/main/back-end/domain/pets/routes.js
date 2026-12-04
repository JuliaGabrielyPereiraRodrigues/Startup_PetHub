import { Router } from "express";
import Pet from "./model.js";
import { authMiddleware } from "../../middleware/auth.js";
import { uploadAvatars } from "../../middleware/upload.js";
import { validarConteudoArquivo } from "../../middleware/validateFileContent.js";
import { validarObjectId } from "../../middleware/validateObjectId.js";
import { escaparRegex } from "../../middleware/sanitize.js";

const router = Router();
router.param("id", validarObjectId);
router.param("vacinaId", validarObjectId);

// GET /api/pets - lista apenas os pets do próprio usuário
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { busca } = req.query;
    const filter = { dono: req.user.userId };
    if (busca) {
      filter.$or = [
        { nome: new RegExp(escaparRegex(busca), "i") },
        { raca: new RegExp(escaparRegex(busca), "i") },
      ];
    }

    const pets = await Pet.find(filter).limit(100);
    res.json(pets);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao carregar pets", detalhes: error.message });
  }
});

// GET /api/pets/alertas-vacinas - precisa vir ANTES de /:id
router.get("/alertas-vacinas", authMiddleware, async (req, res) => {
  try {
    const pets = await Pet.find({ dono: req.user.userId });
    const alertas = [];
    const hoje = new Date();
    const diasParaAlerta = 7; // Alertar 7 dias antes

    pets.forEach((pet) => {
      if (pet.vacinas && pet.vacinas.length > 0) {
        pet.vacinas.forEach((vacina) => {
          if (vacina.proximaDose && !vacina.alertaEnviado) {
            const diasRestantes = Math.ceil(
              (new Date(vacina.proximaDose) - hoje) / (1000 * 60 * 60 * 24),
            );

            if (diasRestantes > 0 && diasRestantes <= diasParaAlerta) {
              alertas.push({
                petId: pet._id,
                petNome: pet.nome,
                vacinaId: vacina._id,
                vacinaNome: vacina.nome,
                proximaDose: vacina.proximaDose,
                diasRestantes,
              });
            }
          }
        });
      }
    });

    res.json(alertas);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao buscar alertas", detalhes: error.message });
  }
});

// GET /api/pets/:id
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ erro: "Pet não encontrado" });
    if (pet.dono?.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Sem permissão" });
    }
    res.json(pet);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao carregar pet", detalhes: error.message });
  }
});

// POST /api/pets - criar (usuário autenticado)
router.post("/", authMiddleware, uploadAvatars.single("foto"), validarConteudoArquivo, async (req, res) => {
  try {
    let { nome, tipo, raca, idade, peso, foto } = req.body;
    if (!nome) return res.status(400).json({ erro: "Nome do pet é obrigatório" });

    // Converter campos numéricos que podem vir via FormData
    if (idade !== undefined && idade !== "") idade = parseFloat(idade);
    if (peso !== undefined && peso !== "") peso = parseFloat(peso);

    // Se arquivo enviado, usar URL gerada
    if (req.file) {
      foto = `${req.protocol}://${req.get("host")}/uploads/avatars/${req.file.filename}`;
    }

    const novoPet = new Pet({
      nome,
      tipo,
      raca,
      idade,
      peso,
      foto,
      dono: req.user.userId,
    });

    await novoPet.save();
    res.status(201).json(novoPet);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao criar pet", detalhes: error.message });
  }
});

// PUT /api/pets/:id - atualizar (somente dono ou admin) -- básico
router.put("/:id", authMiddleware, uploadAvatars.single("foto"), validarConteudoArquivo, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ erro: "Pet não encontrado" });

    // checar dono
    if (pet.dono && pet.dono.toString() !== req.user.userId && req.user.tipo !== "admin") {
      return res.status(403).json({ erro: "Sem permissão" });
    }

    let { nome, tipo, raca, idade, peso, foto } = req.body;

    // converter numéricos enviados via FormData
    if (idade !== undefined && idade !== "") idade = parseFloat(idade);
    if (peso !== undefined && peso !== "") peso = parseFloat(peso);

    // Se arquivo enviado, sobrescrever foto com URL
    if (req.file) {
      foto = `${req.protocol}://${req.get("host")}/uploads/avatars/${req.file.filename}`;
    }

    if (nome !== undefined) pet.nome = nome;
    if (tipo !== undefined) pet.tipo = tipo;
    if (raca !== undefined) pet.raca = raca;
    if (idade !== undefined) pet.idade = idade;
    if (peso !== undefined) pet.peso = peso;
    if (foto !== undefined) pet.foto = foto;

    await pet.save();
    res.json(pet);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao atualizar pet", detalhes: error.message });
  }
});

// DELETE /api/pets/:id - deletar (somente dono ou admin)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ erro: "Pet não encontrado" });

    if (pet.dono && pet.dono.toString() !== req.user.userId && req.user.tipo !== "admin") {
      return res.status(403).json({ erro: "Sem permissão" });
    }

    await pet.deleteOne();
    res.json({ mensagem: "Pet removido com sucesso" });
  } catch (error) {
    res.status(500).json({ erro: "Erro ao deletar pet", detalhes: error.message });
  }
});

// POST /api/pets/:id/vacinas - adicionar vacina
router.post("/:id/vacinas", authMiddleware, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ erro: "Pet não encontrado" });

    if (pet.dono && pet.dono.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Sem permissão" });
    }

    const { nome, dataAplicacao, proximaDose, lote, veterinario, observacoes } = req.body;
    if (!nome || !dataAplicacao) {
      return res.status(400).json({ erro: "Nome e data da vacina são obrigatórios" });
    }

    pet.vacinas.push({ nome, dataAplicacao, proximaDose, lote, veterinario, observacoes });
    await pet.save();
    
    res.status(201).json(pet);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao adicionar vacina", detalhes: error.message });
  }
});

// PUT /api/pets/:id/vacinas/:vacinaId - atualizar vacina
router.put("/:id/vacinas/:vacinaId", authMiddleware, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ erro: "Pet não encontrado" });

    if (pet.dono && pet.dono.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Sem permissão" });
    }

    const vacina = pet.vacinas.id(req.params.vacinaId);
    if (!vacina) return res.status(404).json({ erro: "Vacina não encontrada" });

    const { nome, dataAplicacao, proximaDose, lote, veterinario, observacoes } = req.body;
    if (nome !== undefined) vacina.nome = nome;
    if (dataAplicacao !== undefined) vacina.dataAplicacao = dataAplicacao;
    if (proximaDose !== undefined) vacina.proximaDose = proximaDose;
    if (lote !== undefined) vacina.lote = lote;
    if (veterinario !== undefined) vacina.veterinario = veterinario;
    if (observacoes !== undefined) vacina.observacoes = observacoes;

    await pet.save();
    res.json(pet);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao atualizar vacina", detalhes: error.message });
  }
});

// DELETE /api/pets/:id/vacinas/:vacinaId - remover vacina
router.delete("/:id/vacinas/:vacinaId", authMiddleware, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ erro: "Pet não encontrado" });

    if (pet.dono && pet.dono.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Sem permissão" });
    }

    pet.vacinas.pull(req.params.vacinaId);
    await pet.save();
    
    res.json({ mensagem: "Vacina removida com sucesso", pet });
  } catch (error) {
    res.status(500).json({ erro: "Erro ao remover vacina", detalhes: error.message });
  }
});

// PATCH /api/pets/:id/vacinas/:vacinaId/marcar-alerta - marcar alerta como enviado
router.patch("/:id/vacinas/:vacinaId/marcar-alerta", authMiddleware, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ erro: "Pet não encontrado" });

    if (pet.dono && pet.dono.toString() !== req.user.userId) {
      return res.status(403).json({ erro: "Sem permissão" });
    }

    const vacina = pet.vacinas.id(req.params.vacinaId);
    if (!vacina) return res.status(404).json({ erro: "Vacina não encontrada" });

    vacina.alertaEnviado = true;
    await pet.save();
    
    res.json({ mensagem: "Alerta marcado como enviado", pet });
  } catch (error) {
    res.status(500).json({ erro: "Erro ao marcar alerta", detalhes: error.message });
  }
});

export default router;
