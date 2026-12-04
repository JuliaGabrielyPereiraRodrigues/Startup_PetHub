import { Schema, model } from "mongoose";

const horarioSchema = new Schema({
  diaSemana: {
    type: Number, // 0 = Domingo, 1 = Segunda, etc.
    required: true,
  },
  abertura: String, // "08:00"
  fechamento: String, // "18:00"
  fechado: {
    type: Boolean,
    default: false,
  },
});

const parceiroSchema = new Schema({
  nome: {
    type: String,
    required: true,
  },
  tipo: {
    type: String,
    enum: [
      "petshop",
      "veterinaria",
      "clinica",
      "hotel",
      "creche",
      "banho_tosa",
      "adestramento",
      "outro",
    ],
    required: true,
  },
  descricao: String,
  servicos: [String], // ["Banho", "Tosa", "Consulta Veterinária"]
  telefone: {
    type: String,
    required: true,
  },
  email: String,
  site: String,
  instagram: String,
  endereco: {
    rua: String,
    numero: String,
    bairro: String,
    cidade: String,
    estado: String,
    cep: String,
    latitude: Number,
    longitude: Number,
  },
  horarios: [horarioSchema],
  fotos: [String],
  logo: String,
  avaliacao: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  totalAvaliacoes: {
    type: Number,
    default: 0,
  },
  ativo: {
    type: Boolean,
    default: true,
  },
  destaque: {
    type: Boolean,
    default: false,
  },
  descontoClube: {
    ativo: {
      type: Boolean,
      default: false,
    },
    porcentagem: Number,
    descricao: String,
  },
  criadoEm: {
    type: Date,
    default: Date.now,
  },
});

const Parceiro = model("Parceiro", parceiroSchema);
export default Parceiro;