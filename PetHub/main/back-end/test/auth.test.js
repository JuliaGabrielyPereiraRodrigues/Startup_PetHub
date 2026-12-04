import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { authMiddleware, requireRole } from "../middleware/auth.js";

process.env.JWT_SECRET = "segredo-de-teste";

function criarRes() {
  return {
    statusCode: 200,
    body: null,
    status(codigo) {
      this.statusCode = codigo;
      return this;
    },
    json(corpo) {
      this.body = corpo;
      return this;
    },
  };
}

test("authMiddleware rejeita requisição sem token", () => {
  const req = { headers: {} };
  const res = criarRes();
  let chamouNext = false;

  authMiddleware(req, res, () => {
    chamouNext = true;
  });

  assert.equal(res.statusCode, 401);
  assert.equal(chamouNext, false);
});

test("authMiddleware rejeita token inválido", () => {
  const req = { headers: { authorization: "Bearer token-invalido" } };
  const res = criarRes();
  let chamouNext = false;

  authMiddleware(req, res, () => {
    chamouNext = true;
  });

  assert.equal(res.statusCode, 401);
  assert.equal(chamouNext, false);
});

test("authMiddleware aceita token válido e popula req.user", () => {
  const token = jwt.sign(
    { userId: "123", tipo: "cliente" },
    process.env.JWT_SECRET,
  );
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = criarRes();
  let chamouNext = false;

  authMiddleware(req, res, () => {
    chamouNext = true;
  });

  assert.equal(chamouNext, true);
  assert.equal(req.user.userId, "123");
  assert.equal(req.user.tipo, "cliente");
});

test("requireRole permite o perfil autorizado", () => {
  const req = { user: { tipo: "parceiro" } };
  const res = criarRes();
  let chamouNext = false;

  requireRole("parceiro")(req, res, () => {
    chamouNext = true;
  });

  assert.equal(chamouNext, true);
});

test("requireRole bloqueia perfil não autorizado", () => {
  const req = { user: { tipo: "cliente" } };
  const res = criarRes();
  let chamouNext = false;

  requireRole("parceiro")(req, res, () => {
    chamouNext = true;
  });

  assert.equal(res.statusCode, 403);
  assert.equal(chamouNext, false);
});
