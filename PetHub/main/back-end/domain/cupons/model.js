import { Schema, model } from "mongoose";

const cupomSchema = new Schema({
  codigo: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  descricao: {
    type: String,
    required: true,
  },
  tipo: {
    type: String,
    enum: ["porcentagem", "valor"],
    required: true,
  },
  valor: {
    type: Number,
    required: true,
    min: 0,
  },
  valorMinimo: {
    type: Number,
    default: 0,
  },
  descontoMaximo: {
    type: Number, // Máximo de desconto em reais (apenas para porcentagem)
  },
  limiteUsos: {
    type: Number,
    default: 100,
  },
  usos: {
    type: Number,
    default: 0,
  },
  dataValidade: {
    type: Date,
    required: true,
  },
  ativo: {
    type: Boolean,
    default: true,
  },
  criador: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  criadoEm: {
    type: Date,
    default: Date.now,
  },
});

const Cupom = model("Cupom", cupomSchema);
export default Cupom;