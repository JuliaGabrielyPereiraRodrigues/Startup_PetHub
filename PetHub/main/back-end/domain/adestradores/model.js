import { Schema, model } from "mongoose";

const parceiroSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  especialidades: [
    {
      type: String,
      enum: [
        // Adestramento
        "adestramento_basico",
        "adestramento_avancado",
        "comportamento_agressivo",
        "ansiedade_separacao",
        "socializacao",
        "adestramento_filhotes",
        "caes_idosos",
        "problemas_comportamentais",
        // Estética
        "banho_tosa",
        "tosa_higienica",
        "hidratacao",
        "escovacao",
        // Saúde
        "veterinaria",
        "veterinaria_emergencia",
        "vacinas",
        "consultas",
        "cirurgias",
        "exames",
        // Hospedagem e Cuidados
        "hotel_pet",
        "creche_pet",
        "pet_sitting",
        "passeio",
        // Outros Serviços
        "transporte_pet",
        "fotografia_pet",
        "fisioterapia",
        "acupuntura",
        // Produtos
        "venda_racoes",
        "venda_acessorios",
        "venda_medicamentos",
        "venda_brinquedos",
      ],
    },
  ],
  experiencia: { type: Number, required: true },
  certificacoes: [String],
  descricao: { type: String, required: true },
  preco_por_hora: { type: Number },
  raio_atendimento: { type: Number, default: 10 },
  disponibilidade: {
    segunda: [{ inicio: String, fim: String }],
    terca: [{ inicio: String, fim: String }],
    quarta: [{ inicio: String, fim: String }],
    quinta: [{ inicio: String, fim: String }],
    sexta: [{ inicio: String, fim: String }],
    sabado: [{ inicio: String, fim: String }],
    domingo: [{ inicio: String, fim: String }],
  },
  // Dados profissionais
  cnpj: { type: String },
  razaoSocial: { type: String },
  inscricaoMunicipal: { type: String },
  // Contato comercial
  emailComercial: { type: String },
  telefoneComercial: { type: String },
  whatsapp: { type: String },
  site: { type: String },
  redesSociais: {
    facebook: String,
    instagram: String,
    tiktok: String,
  },
  // Avaliações
  avaliacao_media: { type: Number, default: 0 },
  total_avaliacoes: { type: Number, default: 0 },
  // Status
  ativo: { type: Boolean, default: true },
  verificado: { type: Boolean, default: false },
  avatar: { type: String },
  criadoEm: { type: Date, default: Date.now },
});

// Manter o nome da coleção como "adestradors" para compatibilidade
const Adestrador = model("Adestrador", parceiroSchema);
export default Adestrador;
