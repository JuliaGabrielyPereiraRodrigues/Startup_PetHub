import { Schema, model } from "mongoose";

const avaliacaoSchema = new Schema({
  agendamento: {
    type: Schema.Types.ObjectId,
    ref: "Agendamento",
    required: true,
  },
  cliente: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  adestrador: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  nota: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comentario: String,
  aspectos: {
    pontualidade: { type: Number, min: 1, max: 5 },
    conhecimento: { type: Number, min: 1, max: 5 },
    paciencia: { type: Number, min: 1, max: 5 },
    resultados: { type: Number, min: 1, max: 5 },
  },
  recomenda: { type: Boolean, default: true },
  criadoEm: { type: Date, default: Date.now },
});

const Avaliacao = model("Avaliacao", avaliacaoSchema);
export default Avaliacao;
