import { Schema, model } from "mongoose";

const servicoSchema = new Schema({
  titulo: { type: String, required: true },
  descricao: { type: String },
  duracao: { type: String },
  preco: { type: Number, required: true },
  imagem: { type: String },
  criadoEm: { type: Date, default: Date.now },
  criador: { type: Schema.Types.ObjectId, ref: "User", required: true },
});

const Servico = model("Servico", servicoSchema);
export default Servico;
