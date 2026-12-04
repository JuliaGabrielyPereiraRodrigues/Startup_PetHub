import { Schema, model } from "mongoose";

const notificacaoSchema = new Schema({
  usuario: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  tipo: {
    type: String,
    enum: [
      "novo_agendamento",
      "agendamento_confirmado",
      "agendamento_cancelado",
      "servico_concluido",
      "novo_pedido",
      "pedido_atualizado",
      "pedido_entregue",
      "cupom_aplicado",
      "vacina_proxima",
      "nova_avaliacao",
      "nova_mensagem",
    ],
    required: true,
  },
  titulo: {
    type: String,
    required: true,
  },
  mensagem: {
    type: String,
    required: true,
  },
  link: {
    type: String, // URL para onde a notificação deve redirecionar
  },
  lida: {
    type: Boolean,
    default: false,
  },
  dados: {
    type: Schema.Types.Mixed, // Dados extras (IDs de agendamento, pedido, etc)
  },
  criadaEm: {
    type: Date,
    default: Date.now,
  },
});

const Notificacao = model("Notificacao", notificacaoSchema);
export default Notificacao;
