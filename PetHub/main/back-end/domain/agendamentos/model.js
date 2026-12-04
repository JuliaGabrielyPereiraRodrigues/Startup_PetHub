import { Schema, model } from "mongoose";

const agendamentoSchema = new Schema({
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
  cao: {
    nome: { type: String },
    raca: String,
    idade: Number,
    peso: Number,
    temperamento: String,
    problemas_comportamentais: [String],
    observacoes: String,
  },
  servico: {
    tipo: {
      type: String,
      required: true,
    },
    especialidade: String,
    descricao: String,
    duracao: { type: Number, required: true },
    preco: { type: Number, required: true },
  },
  data_hora: { type: Date, required: true },
  endereco: {
    rua: String,
    numero: String,
    bairro: String,
    cidade: String,
    cep: String,
    complemento: String,
  },
  status: {
    type: String,
    enum: [
      "pendente",
      "confirmado",
      "em_andamento",
      "concluido",
      "cancelado",
      "reagendado",
    ],
    default: "pendente",
  },
  observacoes_cliente: String,
  relatorio_adestrador: String,
  pagamento: {
    status: {
      type: String,
      enum: ["pendente", "pago", "reembolsado"],
      default: "pendente",
    },
    metodo: String,
    valor: Number,
    data_pagamento: Date,
  },
  criadoEm: { type: Date, default: Date.now },
  atualizadoEm: { type: Date, default: Date.now },
});

const Agendamento = model("Agendamento", agendamentoSchema);
export default Agendamento;
