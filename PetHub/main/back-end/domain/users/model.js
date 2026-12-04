import { Schema, model } from "mongoose";

const userSchema = new Schema({
  nome: { type: String, required: true },
  email: {
    type: String,
    unique: true,
    required: true,
  },
  password: { type: String, required: true },
  telefone: { type: String, required: true },
  endereco: {
    rua: String,
    numero: String,
    bairro: String,
    cidade: String,
    cep: String,
  },
  tipo: {
    type: String,
    enum: ["cliente", "parceiro"],
    required: true,
  },
  avatar: { type: String },
  ativo: { type: Boolean, default: true },
  criadoEm: { type: Date, default: Date.now },
});

const User = model("User", userSchema);
export default User;
