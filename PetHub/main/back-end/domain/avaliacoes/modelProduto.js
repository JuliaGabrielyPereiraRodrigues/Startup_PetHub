import { Schema, model } from "mongoose";

const avaliacaoProdutoSchema = new Schema({
  produto: {
    type: Schema.Types.ObjectId,
    ref: "Produto",
    required: true,
  },
  cliente: {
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
  comentario: {
    type: String,
    maxlength: 500,
  },
  criadoEm: { type: Date, default: Date.now },
});

// Impedir avaliações duplicadas do mesmo cliente para o mesmo produto
avaliacaoProdutoSchema.index({ produto: 1, cliente: 1 }, { unique: true });

const AvaliacaoProduto = model("AvaliacaoProduto", avaliacaoProdutoSchema);
export default AvaliacaoProduto;
