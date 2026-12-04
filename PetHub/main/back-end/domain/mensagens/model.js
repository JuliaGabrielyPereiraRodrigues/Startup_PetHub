import mongoose from "mongoose";

const mensagemSchema = new mongoose.Schema(
  {
    agendamentoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agendamento",
    },
    pedidoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pedido",
    },
    remetente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    destinatario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    conteudo: {
      type: String,
      required: true,
    },
    tipo: {
      type: String,
      enum: ["texto", "imagem", "documento"],
      default: "texto",
    },
    arquivo: {
      nome: String,
      url: String,
      tipo: String,
    },
    dataEnvio: {
      type: Date,
      default: Date.now,
    },
    visualizada: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: "mensagens",
  },
);

export default mongoose.model("Mensagem", mensagemSchema);
