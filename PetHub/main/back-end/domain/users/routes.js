import { Router } from "express";
import User from "./model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import { authMiddleware } from "../../middleware/auth.js";
import { uploadAvatars } from "../../middleware/upload.js";
import { validarConteudoArquivo } from "../../middleware/validateFileContent.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import Adestrador from "../adestradores/model.js";

const router = Router();

const uploadPath = path.resolve("uploads/avatars");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

router.post(
  "/upload-avatar",
  authMiddleware,
  uploadAvatars.single("avatar"),
  validarConteudoArquivo,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ erro: "Nenhum arquivo enviado" });
      }

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({ erro: "Usuário não encontrado" });
      }

      if (user.avatar) {
        const avatarAnterior = path.join(
          uploadPath,
          path.basename(user.avatar),
        );
        if (fs.existsSync(avatarAnterior)) {
          fs.unlinkSync(avatarAnterior);
        }
      }

      user.avatar = `/uploads/avatars/${req.file.filename}`;
      await user.save();

      // Sincronizar avatar com perfil de parceiro se existir
      if (user.tipo === "parceiro") {
        const adestrador = await Adestrador.findOne({ userId: user._id });
        if (adestrador) {
          adestrador.avatar = user.avatar;
          await adestrador.save();
        }
      }

      res.json({
        mensagem: "Avatar atualizado com sucesso!",
        avatar: user.avatar,
      });
    } catch (error) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res
        .status(500)
        .json({ erro: "Erro ao fazer upload", detalhes: error.message });
    }
  },
);

router.post("/registro", async (req, res) => {
  try {
    const { nome, email, password, telefone, endereco, tipo } = req.body;

    if (!nome || !email || !password || !telefone || !tipo) {
      return res.status(400).json({ erro: "Campos obrigatórios faltando." });
    }

    if (
      typeof nome !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof telefone !== "string"
    ) {
      return res.status(400).json({ erro: "Dados inválidos." });
    }

    if (!["cliente", "parceiro"].includes(tipo)) {
      return res.status(400).json({ erro: "Tipo de usuário inválido." });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ erro: "A senha deve ter pelo menos 6 caracteres." });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({ erro: "Email já cadastrado." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      nome,
      email,
      password: hashedPassword,
      telefone,
      endereco,
      tipo,
    });

    await newUser.save();

    res.status(201).json({
      mensagem: "Usuário criado com sucesso.",
      user: { nome, email, tipo },
    });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao criar usuário", detalhes: error.message });
  }
});

router.post(
  "/login",
  rateLimit({ windowMs: 60_000, max: 10, mensagem: "Muitas tentativas de login. Aguarde um minuto." }),
  async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ erro: "Email e senha são obrigatórios." });
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ erro: "Dados inválidos." });
    }

    const user = await User.findOne({ email, ativo: true });
    if (!user) {
      return res.status(401).json({ erro: "Usuário ou senha inválidos." });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ erro: "Usuário ou senha inválidos." });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, tipo: user.tipo },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.json({
      mensagem: "Login efetuado com sucesso.",
      token,
      user: {
        id: user._id,
        nome: user.nome,
        email: user.email,
        tipo: user.tipo,
      },
    });
  } catch (error) {
    res.status(500).json({ erro: "Erro no login", detalhes: error.message });
  }
});

router.get("/perfil", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) {
      return res.status(404).json({ erro: "Usuário não encontrado." });
    }

    res.json({ user });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao carregar perfil.", detalhes: error.message });
  }
});

router.put("/atualizar-perfil", authMiddleware, async (req, res) => {
  try {
    const { nome, telefone, endereco } = req.body;

    if (!nome || !telefone) {
      return res.status(400).json({ erro: "Nome e telefone são obrigatórios." });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ erro: "Usuário não encontrado." });
    }

    user.nome = nome;
    user.telefone = telefone;
    if (endereco) {
      user.endereco = {
        rua: endereco.rua || user.endereco?.rua || "",
        numero: endereco.numero || user.endereco?.numero || "",
        bairro: endereco.bairro || user.endereco?.bairro || "",
        cidade: endereco.cidade || user.endereco?.cidade || "",
        cep: endereco.cep || user.endereco?.cep || "",
      };
    }

    await user.save();

    res.json({
      mensagem: "Perfil atualizado com sucesso!",
      user: {
        id: user._id,
        nome: user.nome,
        email: user.email,
        telefone: user.telefone,
        endereco: user.endereco,
        tipo: user.tipo,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ erro: "Erro ao atualizar perfil", detalhes: error.message });
  }
});

export default router;