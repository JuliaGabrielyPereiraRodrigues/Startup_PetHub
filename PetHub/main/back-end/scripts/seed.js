import 'dotenv/config';
import connectDb from '../config/db.js';
import bcrypt from 'bcryptjs';
import User from '../domain/users/model.js';
import Adestrador from '../domain/adestradores/model.js';
import Agendamento from '../domain/agendamentos/model.js';
import Avaliacao from '../domain/avaliacoes/model.js';
import Mensagem from '../domain/mensagens/model.js';
import Produto from '../domain/produtos/model.js';
import Servico from '../domain/servicos/model.js';

const run = async () => {
  await connectDb();

  try {
    console.log('\n🌱 ========== INICIANDO SEED DO BANCO ==========\n');

    // Limpar todos os dados
    console.log('🗑️  Limpando collections...');
    await Promise.all([
      User.deleteMany({}),
      Adestrador.deleteMany({}),
      Produto.deleteMany({}),
      Servico.deleteMany({}),
      Agendamento.deleteMany({}),
      Avaliacao.deleteMany({}),
      Mensagem.deleteMany({}),
    ]);
    console.log('✅ Collections limpas\n');

    // ==================== CRIAR USUÁRIOS CLIENTES ====================
    console.log('👥 Criando clientes...');
    const clientesSeed = [
      {
        nome: 'João Silva',
        email: 'joao@email.com',
        password: '123456',
        tipo: 'cliente',
        telefone: '11987654321',
        endereco: 'Avenida Paulista, 1000',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678901',
      },
      {
        nome: 'Maria Santos',
        email: 'maria@email.com',
        password: '123456',
        tipo: 'cliente',
        telefone: '11987654322',
        endereco: 'Rua da Consolação, 500',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678902',
      },
      {
        nome: 'Pedro Costa',
        email: 'pedro@email.com',
        password: '123456',
        tipo: 'cliente',
        telefone: '11987654323',
        endereco: 'Rua Oscar Freire, 200',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678903',
      },
      {
        nome: 'Ana Oliveira',
        email: 'ana@email.com',
        password: '123456',
        tipo: 'cliente',
        telefone: '11987654324',
        endereco: 'Avenida Brasil, 800',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678904',
      },
    ];

    const clientesDB = [];
    for (const cliente of clientesSeed) {
      const hashed = await bcrypt.hash(cliente.password, 10);
      const novoCliente = await User.create({
        ...cliente,
        password: hashed,
      });
      clientesDB.push(novoCliente);
      console.log(`  ✅ Cliente: ${cliente.nome}`);
    }
    console.log(`\n📊 Total: ${clientesDB.length} clientes\n`);

    // ==================== CRIAR USUÁRIOS PRESTADORES ====================
    console.log('🐕 Criando prestadores de serviço...');
    const prestadoresSeed = [
      {
        nome: 'Carlos Mendes',
        email: 'carlos.adestrador@email.com',
        password: '123456',
        tipo: 'adestrador',
        telefone: '11988888881',
        endereco: 'Rua A, 123',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678905',
      },
      {
        nome: 'Beatriz Lima',
        email: 'beatriz.tosa@email.com',
        password: '123456',
        tipo: 'adestrador',
        telefone: '11988888882',
        endereco: 'Rua B, 456',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678906',
      },
      {
        nome: 'Roberto Dias',
        email: 'roberto.hospedagem@email.com',
        password: '123456',
        tipo: 'adestrador',
        telefone: '11988888883',
        endereco: 'Rua C, 789',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678907',
      },
      {
        nome: 'Camila Rocha',
        email: 'camila.veterinaria@email.com',
        password: '123456',
        tipo: 'adestrador',
        telefone: '11988888884',
        endereco: 'Rua D, 321',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678908',
      },
      {
        nome: 'Lucas Martins',
        email: 'lucas.passeio@email.com',
        password: '123456',
        tipo: 'adestrador',
        telefone: '11988888885',
        endereco: 'Rua E, 654',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678909',
      },
      {
        nome: 'Fernanda Costa',
        email: 'fernanda.daycare@email.com',
        password: '123456',
        tipo: 'adestrador',
        telefone: '11988888886',
        endereco: 'Rua F, 987',
        cidade: 'São Paulo',
        estado: 'SP',
        cpf: '12345678910',
      },
    ];

    const prestadoresDB = [];
    for (const prestador of prestadoresSeed) {
      const hashed = await bcrypt.hash(prestador.password, 10);
      const novoPrestador = await User.create({
        ...prestador,
        password: hashed,
      });
      prestadoresDB.push(novoPrestador);
      console.log(`  ✅ Prestador: ${prestador.nome}`);
    }
    console.log(`\n📊 Total: ${prestadoresDB.length} prestadores\n`);

    // ==================== CRIAR PERFIS DE ADESTRADORES ====================
    console.log('📋 Criando perfis de adestradores...');
    const perfisAdestraadores = [
      {
        userId: prestadoresDB[0]._id,
        especialidades: ['obediencia_basica', 'comportamento_agressivo', 'filhotes'],
        experiencia: 10,
        certificacoes: ['ABADA', 'International Dog Trainer'],
        descricao: 'Especialista em comportamento canino com 10 anos de experiência',
        preco_por_hora: 150.0,
        disponibilidade: {
          segunda: [{ inicio: '09:00', fim: '17:00' }],
          terca: [{ inicio: '09:00', fim: '17:00' }],
          quarta: [{ inicio: '09:00', fim: '17:00' }],
          quinta: [{ inicio: '09:00', fim: '17:00' }],
          sexta: [{ inicio: '09:00', fim: '17:00' }],
          sabado: [{ inicio: '10:00', fim: '14:00' }],
        },
      },
      {
        userId: prestadoresDB[1]._id,
        especialidades: ['socializacao', 'filhotes'],
        experiencia: 8,
        certificacoes: ['Grooming Professional', 'Pet Beauty'],
        descricao: 'Profissional de estética e higiene pet com melhor custo-benefício',
        preco_por_hora: 120.0,
        disponibilidade: {
          segunda: [{ inicio: '09:00', fim: '18:00' }],
          terca: [{ inicio: '09:00', fim: '18:00' }],
          quarta: [{ inicio: '09:00', fim: '18:00' }],
          quinta: [{ inicio: '09:00', fim: '18:00' }],
          sexta: [{ inicio: '09:00', fim: '18:00' }],
          sabado: [{ inicio: '10:00', fim: '16:00' }],
        },
      },
      {
        userId: prestadoresDB[2]._id,
        especialidades: ['socializacao', 'filhotes'],
        experiencia: 12,
        certificacoes: ['Pet Care Specialist', 'Zoologia'],
        descricao: 'Hospedagem segura e confortável para seu melhor amigo',
        preco_por_hora: 80.0,
        disponibilidade: {
          segunda: [{ inicio: '07:00', fim: '22:00' }],
          terca: [{ inicio: '07:00', fim: '22:00' }],
          quarta: [{ inicio: '07:00', fim: '22:00' }],
          quinta: [{ inicio: '07:00', fim: '22:00' }],
          sexta: [{ inicio: '07:00', fim: '22:00' }],
          sabado: [{ inicio: '07:00', fim: '22:00' }],
          domingo: [{ inicio: '07:00', fim: '22:00' }],
        },
      },
      {
        userId: prestadoresDB[3]._id,
        especialidades: ['obediencia_basica', 'comportamento_agressivo'],
        experiencia: 15,
        certificacoes: ['Veterinária', 'Clínica Geral'],
        descricao: 'Médica veterinária com atendimento completo e emergencial',
        preco_por_hora: 200.0,
        disponibilidade: {
          segunda: [{ inicio: '08:00', fim: '20:00' }],
          terca: [{ inicio: '08:00', fim: '20:00' }],
          quarta: [{ inicio: '08:00', fim: '20:00' }],
          quinta: [{ inicio: '08:00', fim: '20:00' }],
          sexta: [{ inicio: '08:00', fim: '20:00' }],
          sabado: [{ inicio: '09:00', fim: '13:00' }],
        },
      },
      {
        userId: prestadoresDB[4]._id,
        especialidades: ['socializacao', 'filhotes'],
        experiencia: 6,
        certificacoes: ['Dog Walker', 'Pet Care'],
        descricao: 'Passeios divertidos e seguro para seu cão de todas as raças',
        preco_por_hora: 60.0,
        disponibilidade: {
          segunda: [{ inicio: '07:00', fim: '19:00' }],
          terca: [{ inicio: '07:00', fim: '19:00' }],
          quarta: [{ inicio: '07:00', fim: '19:00' }],
          quinta: [{ inicio: '07:00', fim: '19:00' }],
          sexta: [{ inicio: '07:00', fim: '19:00' }],
          sabado: [{ inicio: '10:00', fim: '16:00' }],
        },
      },
      {
        userId: prestadoresDB[5]._id,
        especialidades: ['socializacao', 'filhotes'],
        experiencia: 7,
        certificacoes: ['Pet Daycare Specialist', 'Comportamento Animal'],
        descricao: 'Daycare divertido com atividades, socialização e segurança',
        preco_por_hora: 100.0,
        disponibilidade: {
          segunda: [{ inicio: '07:00', fim: '18:00' }],
          terca: [{ inicio: '07:00', fim: '18:00' }],
          quarta: [{ inicio: '07:00', fim: '18:00' }],
          quinta: [{ inicio: '07:00', fim: '18:00' }],
          sexta: [{ inicio: '07:00', fim: '18:00' }],
        },
      },
    ];

    const adestradoresDB = [];
    for (const perfil of perfisAdestraadores) {
      const novoAdestrador = await Adestrador.create(perfil);
      adestradoresDB.push(novoAdestrador);
      console.log(`  ✅ Perfil: ${prestadoresDB[perfisAdestraadores.indexOf(perfil)].nome}`);
    }
    console.log(`\n📊 Total: ${adestradoresDB.length} perfis\n`);

    // ==================== CRIAR PRODUTOS ====================
    console.log('🛍️  Criando produtos...');
    const produtosSeed = [
      // RAÇÕES (10 produtos)
      {
        nome: 'Ração Premium Adulto 15kg',
        categoria: 'Rações',
        preco: 189.90,
        imagem: 'https://images.pexels.com/photos/5446803/pexels-photo-5446803.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Ração premium para cães adultos com proteína alta e vitaminas essenciais',
        avaliacao: 4.9,
        estoque: 150,
      },
      {
        nome: 'Ração Filhote Crocante 10kg',
        categoria: 'Rações',
        preco: 165.90,
        imagem: 'https://images.pexels.com/photos/3062515/pexels-photo-3062515.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Ração especial para filhotes em crescimento com DHA',
        avaliacao: 4.8,
        estoque: 100,
      },
      {
        nome: 'Ração Light Controle Peso 12kg',
        categoria: 'Rações',
        preco: 175.90,
        imagem: 'https://images.pexels.com/photos/3361685/pexels-photo-3361685.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Ideal para cães com tendência a obesidade',
        avaliacao: 4.7,
        estoque: 80,
      },
      {
        nome: 'Ração Sênior 12kg',
        categoria: 'Rações',
        preco: 185.90,
        imagem: 'https://images.pexels.com/photos/3726850/pexels-photo-3726850.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Ração especial para cães acima de 7 anos com glucosamina',
        avaliacao: 4.6,
        estoque: 60,
      },
      {
        nome: 'Ração Hipoalergênica 15kg',
        categoria: 'Rações',
        preco: 245.90,
        imagem: 'https://images.pexels.com/photos/2607544/pexels-photo-2607544.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Para cães com alergias e sensibilidades',
        avaliacao: 4.9,
        estoque: 40,
      },
      {
        nome: 'Ração Integral Orgânica 10kg',
        categoria: 'Rações',
        preco: 295.90,
        imagem: 'https://images.pexels.com/photos/5212685/pexels-photo-5212685.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: '100% orgânica e natural sem conservantes',
        avaliacao: 5.0,
        estoque: 25,
      },
      {
        nome: 'Ração Médio Porte 15kg',
        categoria: 'Rações',
        preco: 179.90,
        imagem: 'https://images.pexels.com/photos/2662116/pexels-photo-2662116.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Formulada para cães de médio porte',
        avaliacao: 4.7,
        estoque: 90,
      },
      {
        nome: 'Ração Pequeno Porte 5kg',
        categoria: 'Rações',
        preco: 89.90,
        imagem: 'https://images.pexels.com/photos/3361686/pexels-photo-3361686.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Ideal para raças pequenas e toy',
        avaliacao: 4.8,
        estoque: 110,
      },
      {
        nome: 'Ração Premium Grain Free 12kg',
        categoria: 'Rações',
        preco: 285.90,
        imagem: 'https://images.pexels.com/photos/3726849/pexels-photo-3726849.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Sem grãos com carne como principal ingrediente',
        avaliacao: 4.9,
        estoque: 35,
      },
      {
        nome: 'Ração Monoproteína Frango 10kg',
        categoria: 'Rações',
        preco: 215.90,
        imagem: 'https://images.pexels.com/photos/5446804/pexels-photo-5446804.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Apenas uma fonte de proteína - frango',
        avaliacao: 4.8,
        estoque: 45,
      },

      // PETISCOS (10 produtos)
      {
        nome: 'Petisco Natural Frango 200g',
        categoria: 'Petiscos',
        preco: 32.90,
        imagem: 'https://images.pexels.com/photos/3953881/pexels-photo-3953881.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Petisco saudável com frango desfiado',
        avaliacao: 4.8,
        estoque: 200,
      },
      {
        nome: 'Biscoito Integral Cenoura 150g',
        categoria: 'Petiscos',
        preco: 28.90,
        imagem: 'https://images.pexels.com/photos/5537557/pexels-photo-5537557.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Biscoito integral com cenoura - baixo em calorias',
        avaliacao: 4.7,
        estoque: 150,
      },
      {
        nome: 'Ossinho de Rawhide 100g',
        categoria: 'Petiscos',
        preco: 45.90,
        imagem: 'https://images.pexels.com/photos/3952821/pexels-photo-3952821.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Mastigável que limpa os dentes',
        avaliacao: 4.6,
        estoque: 120,
      },
      {
        nome: 'Paleta de Presunto 200g',
        categoria: 'Petiscos',
        preco: 55.90,
        imagem: 'https://images.pexels.com/photos/5537558/pexels-photo-5537558.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Delicia feita com presunto natural',
        avaliacao: 4.9,
        estoque: 90,
      },
      {
        nome: 'Sticks Dental 10 unidades',
        categoria: 'Petiscos',
        preco: 38.90,
        imagem: 'https://images.pexels.com/photos/3953882/pexels-photo-3953882.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Limpa os dentes enquanto mastiga',
        avaliacao: 4.8,
        estoque: 110,
      },
      {
        nome: 'Petisco Crocante Vegetais 150g',
        categoria: 'Petiscos',
        preco: 24.90,
        imagem: 'https://images.pexels.com/photos/5446805/pexels-photo-5446805.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Petisco crocante com vegetais saudáveis',
        avaliacao: 4.7,
        estoque: 130,
      },
      {
        nome: 'Paleta de Carne Seca 150g',
        categoria: 'Petiscos',
        preco: 62.90,
        imagem: 'https://images.pexels.com/photos/5537559/pexels-photo-5537559.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Carne seca premium',
        avaliacao: 4.9,
        estoque: 70,
      },
      {
        nome: 'Kong Stuffable XL',
        categoria: 'Petiscos',
        preco: 85.90,
        imagem: 'https://images.pexels.com/photos/3953883/pexels-photo-3953883.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Kong para recheio de petisco',
        avaliacao: 4.8,
        estoque: 50,
      },
      {
        nome: 'Petisco Light Maçã 120g',
        categoria: 'Petiscos',
        preco: 22.90,
        imagem: 'https://images.pexels.com/photos/3726850/pexels-photo-3726850.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Petisco natural com maçã',
        avaliacao: 4.6,
        estoque: 140,
      },

      // BRINQUEDOS (10 produtos)
      {
        nome: 'Bola de Tênis 3 unidades',
        categoria: 'Brinquedos',
        preco: 29.90,
        imagem: 'https://images.pexels.com/photos/5537560/pexels-photo-5537560.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Bolas de tênis originais para brincar',
        avaliacao: 4.7,
        estoque: 180,
      },
      {
        nome: 'Corda de Algodão Trançada',
        categoria: 'Brinquedos',
        preco: 35.90,
        imagem: 'https://images.pexels.com/photos/3953884/pexels-photo-3953884.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Brinquedo de corda para cabo-de-guerra',
        avaliacao: 4.8,
        estoque: 140,
      },
      {
        nome: 'Kong Rubber Toy Vermelho Grande',
        categoria: 'Brinquedos',
        preco: 85.90,
        imagem: 'https://images.pexels.com/photos/5537561/pexels-photo-5537561.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Brinquedo resistente para cães agressivos',
        avaliacao: 4.9,
        estoque: 60,
      },
      {
        nome: 'Frisbee Disco de Borracha',
        categoria: 'Brinquedos',
        preco: 42.90,
        imagem: 'https://images.pexels.com/photos/5446806/pexels-photo-5446806.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Disco de borracha macio e durável',
        avaliacao: 4.7,
        estoque: 100,
      },
      {
        nome: 'Pelúcia Squeak Bone',
        categoria: 'Brinquedos',
        preco: 48.90,
        imagem: 'https://images.pexels.com/photos/3953885/pexels-photo-3953885.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Brinquedo de pelúcia com som',
        avaliacao: 4.6,
        estoque: 95,
      },
      {
        nome: 'Bola Espinhuda 8cm',
        categoria: 'Brinquedos',
        preco: 22.90,
        imagem: 'https://images.pexels.com/photos/5537562/pexels-photo-5537562.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Bola com espinhos para massagem',
        avaliacao: 4.7,
        estoque: 110,
      },
      {
        nome: 'Osso de Brinquedo Texturizado',
        categoria: 'Brinquedos',
        preco: 32.90,
        imagem: 'https://images.pexels.com/photos/5446807/pexels-photo-5446807.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Osso com diferentes texturas',
        avaliacao: 4.8,
        estoque: 85,
      },
      {
        nome: 'Túnel para Brincadeira',
        categoria: 'Brinquedos',
        preco: 125.90,
        imagem: 'https://images.pexels.com/photos/5537563/pexels-photo-5537563.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Túnel dobrável para atividades',
        avaliacao: 4.9,
        estoque: 30,
      },
      {
        nome: 'Brinquedo para Água Flutuante',
        categoria: 'Brinquedos',
        preco: 38.90,
        imagem: 'https://images.pexels.com/photos/3953886/pexels-photo-3953886.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Brinquedo que flutua na água',
        avaliacao: 4.6,
        estoque: 75,
      },

      // HIGIENE (10 produtos)
      {
        nome: 'Xampu Neutro 500ml',
        categoria: 'Higiene',
        preco: 52.90,
        imagem: 'https://images.pexels.com/photos/5537564/pexels-photo-5537564.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Xampu neutro e hipoalergênico',
        avaliacao: 4.8,
        estoque: 130,
      },
      {
        nome: 'Condicionador Protetor 500ml',
        categoria: 'Higiene',
        preco: 54.90,
        imagem: 'https://images.pexels.com/photos/5446808/pexels-photo-5446808.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Condicionador com proteção UV',
        avaliacao: 4.7,
        estoque: 100,
      },
      {
        nome: 'Escova Dental Pet',
        categoria: 'Higiene',
        preco: 38.90,
        imagem: 'https://images.pexels.com/photos/3953887/pexels-photo-3953887.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Escova e pasta de dente para cães',
        avaliacao: 4.9,
        estoque: 85,
      },
      {
        nome: 'Lenço Higiênico Pet 80 unidades',
        categoria: 'Higiene',
        preco: 29.90,
        imagem: 'https://images.pexels.com/photos/5537565/pexels-photo-5537565.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Lenços para limpeza rápida',
        avaliacao: 4.6,
        estoque: 200,
      },
      {
        nome: 'Spray Higienizador 250ml',
        categoria: 'Higiene',
        preco: 45.90,
        imagem: 'https://images.pexels.com/photos/5446809/pexels-photo-5446809.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Higienizador com aromas agradáveis',
        avaliacao: 4.7,
        estoque: 110,
      },
      {
        nome: 'Xampu Seco 200ml',
        categoria: 'Higiene',
        preco: 42.90,
        imagem: 'https://images.pexels.com/photos/5537566/pexels-photo-5537566.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Xampu seco para limpeza rápida',
        avaliacao: 4.7,
        estoque: 95,
      },
      {
        nome: 'Escova de Banho Silicone',
        categoria: 'Higiene',
        preco: 35.90,
        imagem: 'https://images.pexels.com/photos/5446810/pexels-photo-5446810.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Escova de silicone para massagem',
        avaliacao: 4.8,
        estoque: 75,
      },
      {
        nome: 'Desodorizante Pet 150ml',
        categoria: 'Higiene',
        preco: 32.90,
        imagem: 'https://images.pexels.com/photos/5537567/pexels-photo-5537567.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Desodorizante com aroma agradável',
        avaliacao: 4.6,
        estoque: 120,
      },
      {
        nome: 'Corta Unhas Pet',
        categoria: 'Higiene',
        preco: 62.90,
        imagem: 'https://images.pexels.com/photos/3953888/pexels-photo-3953888.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Tesoura especial para cortar unhas',
        avaliacao: 4.9,
        estoque: 60,
      },
      {
        nome: 'Máquina de Tosa Pet',
        categoria: 'Higiene',
        preco: 185.90,
        imagem: 'https://images.pexels.com/photos/5446811/pexels-photo-5446811.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Máquina de tosa profissional',
        avaliacao: 4.8,
        estoque: 25,
      },

      // ACESSÓRIOS (10 produtos)
      {
        nome: 'Coleira Nylon Ajustável',
        categoria: 'Acessórios',
        preco: 35.90,
        imagem: 'https://images.pexels.com/photos/5537568/pexels-photo-5537568.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Coleira resistente e confortável',
        avaliacao: 4.8,
        estoque: 160,
      },
      {
        nome: 'Guia Trançada 1,5m',
        categoria: 'Acessórios',
        preco: 52.90,
        imagem: 'https://images.pexels.com/photos/5446812/pexels-photo-5446812.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Guia resistente e durável',
        avaliacao: 4.9,
        estoque: 140,
      },
      {
        nome: 'Mochila Pet Portátil',
        categoria: 'Acessórios',
        preco: 125.90,
        imagem: 'https://images.pexels.com/photos/5537569/pexels-photo-5537569.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Mochila para carregar pets pequenos',
        avaliacao: 4.7,
        estoque: 50,
      },
      {
        nome: 'Cama Ortopédica 60x80cm',
        categoria: 'Acessórios',
        preco: 245.90,
        imagem: 'https://images.pexels.com/photos/3953889/pexels-photo-3953889.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Cama confortável com espuma ortopédica',
        avaliacao: 4.9,
        estoque: 35,
      },
      {
        nome: 'Comedouro Automático com Timer',
        categoria: 'Acessórios',
        preco: 195.90,
        imagem: 'https://images.pexels.com/photos/5446813/pexels-photo-5446813.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Comedouro inteligente com programação',
        avaliacao: 4.8,
        estoque: 40,
      },
      {
        nome: 'Bebedouro Automático 2L',
        categoria: 'Acessórios',
        preco: 145.90,
        imagem: 'https://images.pexels.com/photos/5537570/pexels-photo-5537570.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Bebedouro automático com filtro',
        avaliacao: 4.7,
        estoque: 30,
      },
      {
        nome: 'Guia Retrátil 5m',
        categoria: 'Acessórios',
        preco: 89.90,
        imagem: 'https://images.pexels.com/photos/3953890/pexels-photo-3953890.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Guia retrátil com trava de segurança',
        avaliacao: 4.8,
        estoque: 65,
      },
      {
        nome: 'Transportadora Pequena',
        categoria: 'Acessórios',
        preco: 155.90,
        imagem: 'https://images.pexels.com/photos/5446814/pexels-photo-5446814.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Caixa de transporte segura',
        avaliacao: 4.7,
        estoque: 45,
      },
      {
        nome: 'Roupinha Pet Tamanho M',
        categoria: 'Acessórios',
        preco: 75.90,
        imagem: 'https://images.pexels.com/photos/5537571/pexels-photo-5537571.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Roupinha confortável e aquecida',
        avaliacao: 4.6,
        estoque: 85,
      },

      // FARMÁCIA (10 produtos)
      {
        nome: 'Vitaminas Multivitamínicas 60 caps',
        categoria: 'Farmácia',
        preco: 85.90,
        imagem: 'https://images.pexels.com/photos/5537572/pexels-photo-5537572.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Suplemento vitamínico completo',
        avaliacao: 4.8,
        estoque: 75,
      },
      {
        nome: 'Óleo de Coco 250ml',
        categoria: 'Farmácia',
        preco: 42.90,
        imagem: 'https://images.pexels.com/photos/5446815/pexels-photo-5446815.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Óleo de coco puro para saúde',
        avaliacao: 4.9,
        estoque: 90,
      },
      {
        nome: 'Probiótico Digestivo 30 doses',
        categoria: 'Farmácia',
        preco: 68.90,
        imagem: 'https://images.pexels.com/photos/5537573/pexels-photo-5537573.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Probiótico para saúde intestinal',
        avaliacao: 4.7,
        estoque: 60,
      },
      {
        nome: 'Suplemento Articular 120 caps',
        categoria: 'Farmácia',
        preco: 125.90,
        imagem: 'https://images.pexels.com/photos/3953891/pexels-photo-3953891.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Para saúde das articulações',
        avaliacao: 4.8,
        estoque: 45,
      },
      {
        nome: 'Antipulgas Coleira 8 meses',
        categoria: 'Farmácia',
        preco: 95.90,
        imagem: 'https://images.pexels.com/photos/5446816/pexels-photo-5446816.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Coleira repelente de pulgas e carrapatos',
        avaliacao: 4.9,
        estoque: 110,
      },
      {
        nome: 'Vermífugo 10kg 1 dose',
        categoria: 'Farmácia',
        preco: 32.90,
        imagem: 'https://images.pexels.com/photos/5537574/pexels-photo-5537574.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Vermífugo de amplo espectro',
        avaliacao: 4.8,
        estoque: 150,
      },
      {
        nome: 'Colírio Pet 10ml',
        categoria: 'Farmácia',
        preco: 28.90,
        imagem: 'https://images.pexels.com/photos/3953892/pexels-photo-3953892.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Colírio para higiene ocular',
        avaliacao: 4.7,
        estoque: 85,
      },
      {
        nome: 'Pomada Anti-Inflamatória 30g',
        categoria: 'Farmácia',
        preco: 45.90,
        imagem: 'https://images.pexels.com/photos/5446817/pexels-photo-5446817.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Pomada para inflamações',
        avaliacao: 4.8,
        estoque: 70,
      },
      {
        nome: 'Antibiótico Natural 60ml',
        categoria: 'Farmácia',
        preco: 58.90,
        imagem: 'https://images.pexels.com/photos/5537575/pexels-photo-5537575.jpeg?auto=compress&cs=tinysrgb&w=400',
        descricao: 'Antisséptico natural',
        avaliacao: 4.7,
        estoque: 65,
      },
    ];

    const produtosDB = [];
    for (const produto of produtosSeed) {
      const novoProduto = await Produto.create(produto);
      produtosDB.push(novoProduto);
    }
    console.log(`  ✅ Total: ${produtosDB.length} produtos criados\n`);

    // ==================== CRIAR SERVIÇOS ====================
    console.log('🎯 Criando serviços...');
    const servicosSeed = [
      // ADESTRAMENTO
      {
        titulo: 'Adestramento Básico 4 Semanas',
        descricao: 'Programa completo de adestramento com socialização e obediência básica',
        duracao: 2880,
        preco: 600.0,
        imagem: 'https://images.pexels.com/photos/5408189/pexels-photo-5408189.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[0]._id,
        categoria: 'Adestramento',
      },
      {
        titulo: 'Adestramento Comportamental',
        descricao: 'Correção de comportamentos indesejados (agressão, ansiedade, latido excessivo)',
        duracao: 120,
        preco: 200.0,
        imagem: 'https://images.pexels.com/photos/7974383/pexels-photo-7974383.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[0]._id,
        categoria: 'Adestramento',
      },
      {
        titulo: 'Socialização para Filhotes',
        descricao: 'Programa de socialização e primeiros ensinamentos',
        duracao: 90,
        preco: 120.0,
        imagem: 'https://images.pexels.com/photos/5953030/pexels-photo-5953030.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[0]._id,
        categoria: 'Adestramento',
      },

      // HIGIENE
      {
        titulo: 'Tosa e Banho Completo',
        descricao: 'Serviço completo de higiene, tosa, banho e perfume',
        duracao: 120,
        preco: 150.0,
        imagem: 'https://images.pexels.com/photos/5408188/pexels-photo-5408188.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[1]._id,
        categoria: 'Higiene',
      },
      {
        titulo: 'Grooming Completo',
        descricao: 'Unhas, orelhas, banho, tosa personalizada',
        duracao: 180,
        preco: 180.0,
        imagem: 'https://images.pexels.com/photos/7275315/pexels-photo-7275315.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[1]._id,
        categoria: 'Higiene',
      },
      {
        titulo: 'Banho e Secar',
        descricao: 'Banho completo com secagem profissional',
        duracao: 60,
        preco: 100.0,
        imagem: 'https://images.pexels.com/photos/4588014/pexels-photo-4588014.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[1]._id,
        categoria: 'Higiene',
      },
      {
        titulo: 'Tosa Higiênica',
        descricao: 'Tosa apenas nas áreas íntimas e patas',
        duracao: 45,
        preco: 80.0,
        imagem: 'https://images.pexels.com/photos/6235216/pexels-photo-6235216.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[1]._id,
        categoria: 'Higiene',
      },

      // PASSEIO
      {
        titulo: 'Passeio Diário 1 Hora',
        descricao: 'Passeio seguro e divertido no parque ou rua',
        duracao: 60,
        preco: 80.0,
        imagem: 'https://images.pexels.com/photos/5408187/pexels-photo-5408187.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[4]._id,
        categoria: 'Passeio',
      },
      {
        titulo: 'Passeio Duplo (2 cães) 1 Hora',
        descricao: 'Passeio para dois cães simultaneamente',
        duracao: 60,
        preco: 120.0,
        imagem: 'https://images.pexels.com/photos/7275316/pexels-photo-7275316.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[4]._id,
        categoria: 'Passeio',
      },
      {
        titulo: 'Passeio 30 minutos',
        descricao: 'Passeio rápido para exercício básico',
        duracao: 30,
        preco: 50.0,
        imagem: 'https://images.pexels.com/photos/4588013/pexels-photo-4588013.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[4]._id,
        categoria: 'Passeio',
      },

      // HOSPEDAGEM
      {
        titulo: 'Hospedagem Premium 24h',
        descricao: 'Hospedagem com cuidados, brincadeiras e alimentação completa',
        duracao: 1440,
        preco: 250.0,
        imagem: 'https://images.pexels.com/photos/6235215/pexels-photo-6235215.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[2]._id,
        categoria: 'Hospedagem',
      },
      {
        titulo: 'Hospedagem com Atividades 24h',
        descricao: 'Hospedagem com atividades, passeios e socialização',
        duracao: 1440,
        preco: 300.0,
        imagem: 'https://images.pexels.com/photos/5953029/pexels-photo-5953029.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[2]._id,
        categoria: 'Hospedagem',
      },
      {
        titulo: 'Daycare 8 Horas',
        descricao: 'Cuidado diário com socialização e atividades',
        duracao: 480,
        preco: 120.0,
        imagem: 'https://images.pexels.com/photos/5408186/pexels-photo-5408186.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[5]._id,
        categoria: 'Daycare',
      },
      {
        titulo: 'Daycare Completo 24h',
        descricao: 'Hospedagem com atividades o dia todo',
        duracao: 1440,
        preco: 200.0,
        imagem: 'https://images.pexels.com/photos/7275317/pexels-photo-7275317.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[5]._id,
        categoria: 'Daycare',
      },

      // VETERINÁRIO
      {
        titulo: 'Consulta Veterinária',
        descricao: 'Consulta completa com diagnóstico e prescrição',
        duracao: 60,
        preco: 200.0,
        imagem: 'https://images.pexels.com/photos/4588012/pexels-photo-4588012.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[3]._id,
        categoria: 'Veterinário',
      },
      {
        titulo: 'Vacinação Anual',
        descricao: 'Vacinação com documento e acompanhamento',
        duracao: 30,
        preco: 150.0,
        imagem: 'https://images.pexels.com/photos/6235214/pexels-photo-6235214.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[3]._id,
        categoria: 'Veterinário',
      },
      {
        titulo: 'Castração/Esterilização',
        descricao: 'Cirurgia com acompanhamento pré e pós-operatório',
        duracao: 180,
        preco: 800.0,
        imagem: 'https://images.pexels.com/photos/5953028/pexels-photo-5953028.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[3]._id,
        categoria: 'Veterinário',
      },
      {
        titulo: 'Ultrassom/Raio-X',
        descricao: 'Exame de imagem com laudos detalhados',
        duracao: 45,
        preco: 300.0,
        imagem: 'https://images.pexels.com/photos/5408185/pexels-photo-5408185.jpeg?auto=compress&cs=tinysrgb&w=400',
        provedor: prestadoresDB[3]._id,
        categoria: 'Veterinário',
      },
    ];

    const servicosDB = [];
    for (const servico of servicosSeed) {
      const novoServico = await Servico.create(servico);
      servicosDB.push(novoServico);
      console.log(`  ✅ Serviço: ${servico.titulo}`);
    }
    console.log(`\n📊 Total: ${servicosDB.length} serviços\n`);

    // ==================== RESUMO FINAL ====================
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log('🎉 SEED CONCLUÍDO COM SUCESSO!\n');
    console.log('📊 RESUMO:');
    console.log(`  ✅ ${clientesDB.length} Clientes`);
    console.log(`  ✅ ${prestadoresDB.length} Prestadores`);
    console.log(`  ✅ ${adestradoresDB.length} Perfis de Adestradores`);
    console.log(`  ✅ ${produtosDB.length} Produtos`);
    console.log(`  ✅ ${servicosDB.length} Serviços`);
    console.log(`\n  📈 TOTAL: ${clientesDB.length + prestadoresDB.length + adestradoresDB.length + produtosDB.length + servicosDB.length} registros\n`);
    console.log('═══════════════════════════════════════════════════════════\n');
  } catch (err) {
    console.error('❌ Erro durante seed:', err.message);
    console.error(err);
  } finally {
    process.exit(0);
  }
};

run();
