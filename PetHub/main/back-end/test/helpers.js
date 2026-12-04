import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../domain/users/model.js";
import Adestrador from "../domain/adestradores/model.js";

process.env.JWT_SECRET = process.env.JWT_SECRET || "segredo-de-teste-nao-usar-em-producao";

let mongo;

export async function iniciarBanco() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri(), { dbName: "pethub-test" });
}

export async function encerrarBanco() {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
}

export async function limparBanco() {
  const colecoes = await mongoose.connection.db.collections();
  for (const colecao of colecoes) {
    await colecao.deleteMany({});
  }
}

export const tokenPara = (user) =>
  jwt.sign(
    { userId: user._id.toString(), email: user.email, tipo: user.tipo },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

export async function criarUsuario({
  nome = "Usuário Teste",
  email = "teste@example.com",
  senha = "senha123",
  telefone = "11999999999",
  tipo = "cliente",
} = {}) {
  const password = await bcrypt.hash(senha, 4);
  return User.create({ nome, email, password, telefone, tipo });
}

export async function criarAdestrador(userId, extras = {}) {
  return Adestrador.create({
    userId,
    especialidades: ["adestramento_basico"],
    experiencia: 2,
    descricao: "Perfil de teste",
    preco_por_hora: 50,
    ativo: true,
    ...extras,
  });
}

export const pngValido = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
