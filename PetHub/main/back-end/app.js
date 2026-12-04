import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { rateLimit } from "./middleware/rateLimit.js";
import { sanitizar } from "./middleware/sanitize.js";

import UserRoutes from "./domain/users/routes.js";
import adestradorRoutes from "./domain/adestradores/routes.js";
import agendamentoRoutes from "./domain/agendamentos/routes.js";
import avaliacaoRoutes from "./domain/avaliacoes/routes.js";
import avaliacaoProdutosRoutes from "./domain/avaliacoes/routesProdutos.js";
import chatRoutes from "./domain/mensagens/routes.js";
import produtosRoutes from "./domain/produtos/routes.js";
import servicosRoutes from "./domain/servicos/routes.js";
import carrinhoRoutes from "./domain/carrinho/routes.js";
import pedidosRoutes from "./domain/pedidos/routes.js";
import cuponsRoutes from "./domain/cupons/routes.js";
import petsRoutes from "./domain/pets/routes.js";
import parceirosRoutes from "./domain/parceiros/routes.js";
import notificacoesRoutes from "./domain/notificacoes/routes.js";

const app = express();
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

// Headers básicos de segurança (equivalente mínimo ao helmet, sem nova dependência).
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use(express.json({ limit: "1mb" }));
app.use(sanitizar);
app.use(rateLimit({ windowMs: 60_000, max: 300 }));

app.use("/uploads", express.static(path.resolve("uploads"), { dotfiles: "deny" }));

app.use("/api/users", UserRoutes);
app.use("/api/adestradores", adestradorRoutes);
app.use("/api/agendamentos", agendamentoRoutes);
app.use("/api/avaliacoes", avaliacaoRoutes);
app.use("/api/avaliacoes-produtos", avaliacaoProdutosRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/produtos", produtosRoutes);
app.use("/api/servicos", servicosRoutes);
app.use("/api/carrinho", carrinhoRoutes);
app.use("/api/pedidos", pedidosRoutes);
app.use("/api/cupons", cuponsRoutes);
app.use("/api/pets", petsRoutes);
app.use("/api/parceiros", parceirosRoutes);
app.use("/api/notificacoes", notificacoesRoutes);

// 404 padronizado.
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

// Tratamento central de erros (inclui erros de upload do multer).
app.use((err, req, res, next) => {
  const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 400 : 500);
  if (status >= 500) console.error("Erro não tratado:", err);
  res.status(status).json({ erro: err.message || "Erro interno do servidor" });
});

export default app;
