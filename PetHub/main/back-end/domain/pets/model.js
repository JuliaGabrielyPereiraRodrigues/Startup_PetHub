import { Schema, model } from "mongoose";

const vacinaSchema = new Schema({
  nome: { type: String, required: true },
  dataAplicacao: { type: Date, required: true },
  proximaDose: { type: Date },
  lote: { type: String },
  veterinario: { type: String },
  observacoes: { type: String },
  comprovante: { type: String }, // URL do comprovante (foto ou PDF)
  alertaEnviado: { type: Boolean, default: false }, // Para controlar se já enviou alerta
});

const petSchema = new Schema({
  nome: { type: String, required: true },
  tipo: { type: String, default: "Cachorro" },
  raca: { type: String },
  idade: { type: Number },
  peso: { type: Number },
  foto: { type: String },
  vacinas: [vacinaSchema],
  dono: { type: Schema.Types.ObjectId, ref: "User" },
  criadoEm: { type: Date, default: Date.now },
});

const Pet = model("Pet", petSchema);
export default Pet;
