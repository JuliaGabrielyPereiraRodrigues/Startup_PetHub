import { Schema, model } from "mongoose";

const produtoSchema = new Schema({
  nome: { type: String, required: true },
  categoria: { type: String, required: true },
  preco: { type: Number, required: true },
  imagem: { type: String },
  descricao: { type: String },
  avaliacao: { type: Number, default: 0 },
  estoque: { type: Number, default: 0 },
  criador: { type: Schema.Types.ObjectId, ref: "User", required: true },
  criadoEm: { type: Date, default: Date.now },
});

const Produto = model("Produto", produtoSchema);
export default Produto;
