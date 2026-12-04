import { Schema, model } from "mongoose";

const carrinhoItemSchema = new Schema({
  produto: {
    type: Schema.Types.ObjectId,
    ref: "Produto",
    required: true,
  },
  quantidade: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
  preco: {
    type: Number,
    required: true,
  },
});

const carrinhoSchema = new Schema({
  usuario: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  itens: [carrinhoItemSchema],
  total: {
    type: Number,
    default: 0,
  },
  atualizadoEm: {
    type: Date,
    default: Date.now,
  },
});

// Calcular total antes de salvar
carrinhoSchema.pre("save", function (next) {
  this.total = this.itens.reduce(
    (acc, item) => acc + item.preco * item.quantidade,
    0
  );
  this.atualizadoEm = Date.now();
  next();
});

const Carrinho = model("Carrinho", carrinhoSchema);
export default Carrinho;