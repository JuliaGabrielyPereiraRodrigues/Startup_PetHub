import { Schema, model } from "mongoose";

const pedidoItemSchema = new Schema({
  produto: {
    type: Schema.Types.ObjectId,
    ref: "Produto",
    required: true,
  },
  nome: { type: String, required: true },
  preco: { type: Number, required: true },
  quantidade: { type: Number, required: true, min: 1 },
  subtotal: { type: Number, required: true },
});

const pedidoSchema = new Schema({
  usuario: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  itens: [pedidoItemSchema],
  endereco: {
    rua: String,
    numero: String,
    bairro: String,
    cidade: String,
    cep: String,
    complemento: String,
  },
  pagamento: {
    metodo: {
      type: String,
      enum: ["pix", "cartao", "boleto"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pendente", "aprovado", "recusado", "estornado"],
      default: "pendente",
    },
  },
  status: {
    type: String,
    enum: ["pendente", "confirmado", "preparando", "enviado", "entregue", "cancelado"],
    default: "pendente",
  },
  subtotal: { type: Number, required: true },
  desconto: { type: Number, default: 0 },
  frete: { type: Number, default: 0 },
  total: { type: Number, required: true },
  cupomAplicado: {
    type: Schema.Types.ObjectId,
    ref: "Cupom",
  },
  rastreio: {
    codigo: String,
    url: String,
  },
  observacoes: String,
  criadoEm: { type: Date, default: Date.now },
  atualizadoEm: { type: Date, default: Date.now },
});

// Atualizar atualizadoEm antes de salvar
pedidoSchema.pre("save", function (next) {
  this.atualizadoEm = Date.now();
  next();
});

const Pedido = model("Pedido", pedidoSchema);
export default Pedido;