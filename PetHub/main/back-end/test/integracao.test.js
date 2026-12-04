import { describe, it, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";

import app from "../app.js";
import Produto from "../domain/produtos/model.js";
import Servico from "../domain/servicos/model.js";
import Pet from "../domain/pets/model.js";
import Agendamento from "../domain/agendamentos/model.js";
import Cupom from "../domain/cupons/model.js";
import Carrinho from "../domain/carrinho/model.js";
import Pedido from "../domain/pedidos/model.js";
import {
  iniciarBanco,
  encerrarBanco,
  limparBanco,
  criarUsuario,
  criarAdestrador,
  tokenPara,
  pngValido,
} from "./helpers.js";

const auth = (user) => ({ Authorization: `Bearer ${tokenPara(user)}` });

let cliente;
let outroCliente;
let parceiro;
let outroParceiro;
let adestrador;

before(async () => {
  await iniciarBanco();
});

after(async () => {
  await encerrarBanco();
});

beforeEach(async () => {
  await limparBanco();

  cliente = await criarUsuario({
    nome: "Cliente Um",
    email: "cliente1@example.com",
  });
  outroCliente = await criarUsuario({
    nome: "Cliente Dois",
    email: "cliente2@example.com",
  });
  parceiro = await criarUsuario({
    nome: "Parceiro Um",
    email: "parceiro1@example.com",
    tipo: "parceiro",
  });
  outroParceiro = await criarUsuario({
    nome: "Parceiro Dois",
    email: "parceiro2@example.com",
    tipo: "parceiro",
  });
  adestrador = await criarAdestrador(parceiro._id);
});

// ---------------------------------------------------------------------------
// Cadastro e autenticação
// ---------------------------------------------------------------------------
describe("Cadastro e autenticação", () => {
  it("cria um usuário cliente com senha criptografada", async () => {
    const res = await request(app).post("/api/users/registro").send({
      nome: "Novo Cliente",
      email: "novo@example.com",
      password: "senha123",
      telefone: "11988887777",
      tipo: "cliente",
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, "novo@example.com");
    assert.equal(res.body.user.tipo, "cliente");
    assert.equal(res.body.user.password, undefined);
  });

  it("rejeita cadastro com email duplicado", async () => {
    const res = await request(app).post("/api/users/registro").send({
      nome: "Repetido",
      email: "cliente1@example.com",
      password: "senha123",
      telefone: "11988887777",
      tipo: "cliente",
    });

    assert.equal(res.status, 409);
  });

  it("rejeita cadastro sem campos obrigatórios", async () => {
    const res = await request(app)
      .post("/api/users/registro")
      .send({ nome: "Incompleto" });

    assert.equal(res.status, 400);
  });

  it("rejeita tipo de usuário inválido", async () => {
    const res = await request(app).post("/api/users/registro").send({
      nome: "Admin Falso",
      email: "admin@example.com",
      password: "senha123",
      telefone: "11988887777",
      tipo: "admin",
    });

    assert.equal(res.status, 400);
  });

  it("rejeita senha curta", async () => {
    const res = await request(app).post("/api/users/registro").send({
      nome: "Senha Curta",
      email: "curta@example.com",
      password: "123",
      telefone: "11988887777",
      tipo: "cliente",
    });

    assert.equal(res.status, 400);
  });

  it("faz login e devolve um token JWT válido", async () => {
    const res = await request(app).post("/api/users/login").send({
      email: "cliente1@example.com",
      password: "senha123",
    });

    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.tipo, "cliente");
  });

  it("rejeita login com senha incorreta", async () => {
    const res = await request(app).post("/api/users/login").send({
      email: "cliente1@example.com",
      password: "errada",
    });

    assert.equal(res.status, 401);
  });

  it("rejeita acesso a rota protegida sem token", async () => {
    const res = await request(app).get("/api/users/perfil");
    assert.equal(res.status, 401);
  });

  it("rejeita acesso com token inválido", async () => {
    const res = await request(app)
      .get("/api/users/perfil")
      .set("Authorization", "Bearer token.invalido.aqui");

    assert.equal(res.status, 401);
  });

  it("retorna o próprio perfil autenticado", async () => {
    const res = await request(app)
      .get("/api/users/perfil")
      .set(auth(cliente));

    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, "cliente1@example.com");
    assert.equal(res.body.user.password, undefined);
  });
});

// ---------------------------------------------------------------------------
// Produtos
// ---------------------------------------------------------------------------
describe("Produtos", () => {
  it("bloqueia criação por cliente", async () => {
    const res = await request(app)
      .post("/api/produtos")
      .set(auth(cliente))
      .field("nome", "Ração Teste")
      .field("categoria", "Rações")
      .field("preco", "50");

    assert.equal(res.status, 403);
  });

  it("permite criação por parceiro e ignora criador enviado", async () => {
    const res = await request(app)
      .post("/api/produtos")
      .set(auth(parceiro))
      .field("nome", "Ração Premium")
      .field("categoria", "Rações")
      .field("preco", "80")
      .field("estoque", "5")
      .field("criador", outroParceiro._id.toString());

    assert.equal(res.status, 201);
    assert.equal(res.body.criador, parceiro._id.toString());
  });

  it("rejeita produto com preço inválido", async () => {
    const res = await request(app)
      .post("/api/produtos")
      .set(auth(parceiro))
      .field("nome", "Produto Ruim")
      .field("categoria", "Rações")
      .field("preco", "-10");

    assert.equal(res.status, 400);
  });

  it("lista produtos publicamente", async () => {
    await Produto.create({
      nome: "Brinquedo",
      categoria: "Brinquedos",
      preco: 20,
      criador: parceiro._id,
    });

    const res = await request(app).get("/api/produtos");
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 1);
  });

  it("bloqueia edição de produto de outro parceiro", async () => {
    const produto = await Produto.create({
      nome: "Coleira",
      categoria: "Acessórios",
      preco: 30,
      criador: parceiro._id,
    });

    const res = await request(app)
      .put(`/api/produtos/${produto._id}`)
      .set(auth(outroParceiro))
      .field("preco", "35");

    assert.equal(res.status, 403);
  });

  it("permite edição pelo dono", async () => {
    const produto = await Produto.create({
      nome: "Coleira",
      categoria: "Acessórios",
      preco: 30,
      criador: parceiro._id,
    });

    const res = await request(app)
      .put(`/api/produtos/${produto._id}`)
      .set(auth(parceiro))
      .field("preco", "35");

    assert.equal(res.status, 200);
    assert.equal(res.body.preco, 35);
  });

  it("permite exclusão somente pelo dono", async () => {
    const produto = await Produto.create({
      nome: "Casinha",
      categoria: "Acessórios",
      preco: 200,
      criador: parceiro._id,
    });

    const negado = await request(app)
      .delete(`/api/produtos/${produto._id}`)
      .set(auth(outroParceiro));
    assert.equal(negado.status, 403);

    const ok = await request(app)
      .delete(`/api/produtos/${produto._id}`)
      .set(auth(parceiro));
    assert.equal(ok.status, 200);
    assert.equal(await Produto.countDocuments(), 0);
  });

  it("responde 400 para ID inválido", async () => {
    const res = await request(app).get("/api/produtos/nao-e-um-id");
    assert.equal(res.status, 400);
  });

  it("lista apenas os produtos do parceiro logado", async () => {
    await Produto.create({
      nome: "Do parceiro",
      categoria: "Rações",
      preco: 10,
      criador: parceiro._id,
    });
    await Produto.create({
      nome: "Do outro",
      categoria: "Rações",
      preco: 10,
      criador: outroParceiro._id,
    });

    const res = await request(app)
      .get("/api/produtos/parceiro/meus")
      .set(auth(parceiro));

    assert.equal(res.status, 200);
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].nome, "Do parceiro");
  });
});

// ---------------------------------------------------------------------------
// Serviços
// ---------------------------------------------------------------------------
describe("Serviços", () => {
  it("bloqueia criação por cliente", async () => {
    const res = await request(app)
      .post("/api/servicos")
      .set(auth(cliente))
      .field("titulo", "Banho")
      .field("preco", "40");

    assert.equal(res.status, 403);
  });

  it("permite criação e edição pelo parceiro dono", async () => {
    const criado = await request(app)
      .post("/api/servicos")
      .set(auth(parceiro))
      .field("titulo", "Tosa")
      .field("preco", "60");

    assert.equal(criado.status, 201);

    const editado = await request(app)
      .put(`/api/servicos/${criado.body._id}`)
      .set(auth(parceiro))
      .field("preco", "70");

    assert.equal(editado.status, 200);
    assert.equal(editado.body.preco, 70);
  });

  it("bloqueia exclusão por outro parceiro", async () => {
    const servico = await Servico.create({
      titulo: "Hospedagem",
      preco: 100,
      criador: parceiro._id,
    });

    const res = await request(app)
      .delete(`/api/servicos/${servico._id}`)
      .set(auth(outroParceiro));

    assert.equal(res.status, 403);
    assert.ok(await Servico.findById(servico._id));
  });

  it("não confunde a rota /parceiro/meus com um ID", async () => {
    await Servico.create({
      titulo: "Meu serviço",
      preco: 10,
      criador: parceiro._id,
    });

    const res = await request(app)
      .get("/api/servicos/parceiro/meus")
      .set(auth(parceiro));

    assert.equal(res.status, 200);
    assert.equal(res.body.length, 1);
  });
});

// ---------------------------------------------------------------------------
// Pets
// ---------------------------------------------------------------------------
describe("Pets", () => {
  it("cria pet vinculado ao próprio usuário", async () => {
    const res = await request(app)
      .post("/api/pets")
      .set(auth(cliente))
      .field("nome", "Rex")
      .field("raca", "Labrador");

    assert.equal(res.status, 201);
    assert.equal(res.body.dono, cliente._id.toString());
  });

  it("lista apenas os pets do próprio usuário", async () => {
    await Pet.create({ nome: "Meu", dono: cliente._id });
    await Pet.create({ nome: "Alheio", dono: outroCliente._id });

    const res = await request(app).get("/api/pets").set(auth(cliente));
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].nome, "Meu");
  });

  it("bloqueia leitura de pet de terceiros", async () => {
    const pet = await Pet.create({ nome: "Alheio", dono: outroCliente._id });

    const res = await request(app).get(`/api/pets/${pet._id}`).set(auth(cliente));
    assert.equal(res.status, 403);
  });

  it("bloqueia edição e exclusão de pet de terceiros", async () => {
    const pet = await Pet.create({ nome: "Alheio", dono: outroCliente._id });

    const put = await request(app)
      .put(`/api/pets/${pet._id}`)
      .set(auth(cliente))
      .field("nome", "Invadido");
    assert.equal(put.status, 403);

    const del = await request(app)
      .delete(`/api/pets/${pet._id}`)
      .set(auth(cliente));
    assert.equal(del.status, 403);
    assert.ok(await Pet.findById(pet._id));
  });

  it("permite ao dono editar e excluir seu pet", async () => {
    const pet = await Pet.create({ nome: "Rex", dono: cliente._id });

    const put = await request(app)
      .put(`/api/pets/${pet._id}`)
      .set(auth(cliente))
      .field("nome", "Rex II");
    assert.equal(put.status, 200);

    const del = await request(app)
      .delete(`/api/pets/${pet._id}`)
      .set(auth(cliente));
    assert.equal(del.status, 200);
    assert.equal(await Pet.countDocuments(), 0);
  });

  it("gerencia vacinas do próprio pet e lista alertas", async () => {
    const pet = await Pet.create({ nome: "Rex", dono: cliente._id });

    const criada = await request(app)
      .post(`/api/pets/${pet._id}/vacinas`)
      .set(auth(cliente))
      .send({
        nome: "V10",
        dataAplicacao: new Date().toISOString(),
        proximaDose: new Date(Date.now() + 3 * 86400000).toISOString(),
      });

    assert.equal(criada.status, 201);

    const alertas = await request(app)
      .get("/api/pets/alertas-vacinas")
      .set(auth(cliente));

    assert.equal(alertas.status, 200);
    assert.equal(alertas.body.length, 1);

    const negado = await request(app)
      .post(`/api/pets/${pet._id}/vacinas`)
      .set(auth(outroCliente))
      .send({ nome: "V8", dataAplicacao: new Date().toISOString() });
    assert.equal(negado.status, 403);
  });
});

// ---------------------------------------------------------------------------
// Agendamentos
// ---------------------------------------------------------------------------
describe("Agendamentos", () => {
  const dadosAgendamento = () => ({
    adestrador: parceiro._id.toString(),
    cao: { nome: "Rex", raca: "Labrador" },
    servico: { tipo: "Adestramento", duracao: 60, preco: 50 },
    data_hora: new Date(Date.now() + 2 * 86400000).toISOString(),
  });

  it("bloqueia criação por parceiro", async () => {
    const res = await request(app)
      .post("/api/agendamentos")
      .set(auth(parceiro))
      .send(dadosAgendamento());

    assert.equal(res.status, 403);
  });

  it("cria agendamento para cliente com pet próprio", async () => {
    const pet = await Pet.create({ nome: "Rex", dono: cliente._id });

    const res = await request(app)
      .post("/api/agendamentos")
      .set(auth(cliente))
      .send({ ...dadosAgendamento(), cao: pet._id.toString() });

    assert.equal(res.status, 201);
    assert.equal(res.body.agendamento.cao.nome, "Rex");
  });

  it("bloqueia agendamento usando pet de terceiros", async () => {
    const pet = await Pet.create({ nome: "Alheio", dono: outroCliente._id });

    const res = await request(app)
      .post("/api/agendamentos")
      .set(auth(cliente))
      .send({ ...dadosAgendamento(), cao: pet._id.toString() });

    assert.equal(res.status, 403);
  });

  it("cada usuário vê apenas os próprios agendamentos", async () => {
    await Agendamento.create({
      cliente: cliente._id,
      adestrador: parceiro._id,
      cao: { nome: "Rex" },
      servico: { tipo: "Adestramento", duracao: 60, preco: 50 },
      data_hora: new Date(),
    });

    const doCliente = await request(app)
      .get("/api/agendamentos")
      .set(auth(cliente));
    assert.equal(doCliente.body.length, 1);

    const daOutraCliente = await request(app)
      .get("/api/agendamentos")
      .set(auth(outroCliente));
    assert.equal(daOutraCliente.body.length, 0);
  });

  it("bloqueia leitura de agendamento alheio", async () => {
    const ag = await Agendamento.create({
      cliente: outroCliente._id,
      adestrador: parceiro._id,
      cao: { nome: "Rex" },
      servico: { tipo: "Adestramento", duracao: 60, preco: 50 },
      data_hora: new Date(),
    });

    const res = await request(app)
      .get(`/api/agendamentos/${ag._id}`)
      .set(auth(cliente));
    assert.equal(res.status, 403);
  });

  it("cliente só pode cancelar; parceiro gerencia os demais status", async () => {
    const ag = await Agendamento.create({
      cliente: cliente._id,
      adestrador: parceiro._id,
      cao: { nome: "Rex" },
      servico: { tipo: "Adestramento", duracao: 60, preco: 50 },
      data_hora: new Date(),
    });

    const tentativaCliente = await request(app)
      .patch(`/api/agendamentos/${ag._id}/status`)
      .set(auth(cliente))
      .send({ status: "confirmado" });
    assert.equal(tentativaCliente.status, 403);

    const cancelamento = await request(app)
      .patch(`/api/agendamentos/${ag._id}/status`)
      .set(auth(cliente))
      .send({ status: "cancelado" });
    assert.equal(cancelamento.status, 200);

    const confirmacao = await request(app)
      .patch(`/api/agendamentos/${ag._id}/status`)
      .set(auth(parceiro))
      .send({ status: "confirmado" });
    assert.equal(confirmacao.status, 200);
  });
});

// ---------------------------------------------------------------------------
// Cupons, carrinho e estoque
// ---------------------------------------------------------------------------
describe("Cupons, carrinho e estoque", () => {
  const cupomPayload = () => ({
    codigo: "PET10",
    descricao: "10% de desconto",
    tipo: "porcentagem",
    valor: 10,
    valorMinimo: 0,
    limiteUsos: 5,
    dataValidade: new Date(Date.now() + 7 * 86400000)
      .toISOString()
      .slice(0, 10),
  });

  it("bloqueia criação de cupom por cliente", async () => {
    const res = await request(app)
      .post("/api/cupons/criar")
      .set(auth(cliente))
      .send(cupomPayload());

    assert.equal(res.status, 403);
  });

  it("permite criação por parceiro e valida o desconto", async () => {
    const criado = await request(app)
      .post("/api/cupons/criar")
      .set(auth(parceiro))
      .send(cupomPayload());

    assert.equal(criado.status, 201);

    const validado = await request(app)
      .post("/api/cupons/validar")
      .set(auth(cliente))
      .send({ codigo: "pet10", valorCarrinho: 100 });

    assert.equal(validado.status, 200);
    assert.equal(validado.body.cupom.desconto, 10);
    assert.equal(validado.body.cupom.valorFinal, 90);
  });

  it("não expõe cupons de outro parceiro na listagem de cupons dele", async () => {
    await Cupom.create({
      ...cupomPayload(),
      dataValidade: new Date(Date.now() + 7 * 86400000),
      criador: parceiro._id,
    });

    const res = await request(app)
      .get("/api/cupons/meus")
      .set(auth(outroParceiro));

    assert.equal(res.status, 200);
    assert.equal(res.body.length, 0);
  });

  it("adiciona item ao carrinho e calcula o total", async () => {
    const produto = await Produto.create({
      nome: "Ração",
      categoria: "Rações",
      preco: 50,
      estoque: 10,
      criador: parceiro._id,
    });

    const res = await request(app)
      .post("/api/carrinho/adicionar")
      .set(auth(cliente))
      .send({ produtoId: produto._id.toString(), quantidade: 2 });

    assert.equal(res.status, 200);
    assert.equal(res.body.carrinho.total, 100);
  });

  it("rejeita adição acima do estoque disponível", async () => {
    const produto = await Produto.create({
      nome: "Ração",
      categoria: "Rações",
      preco: 50,
      estoque: 1,
      criador: parceiro._id,
    });

    const res = await request(app)
      .post("/api/carrinho/adicionar")
      .set(auth(cliente))
      .send({ produtoId: produto._id.toString(), quantidade: 5 });

    assert.equal(res.status, 400);
  });

  it("cria pedido, decrementa estoque e aplica cupom", async () => {
    const produto = await Produto.create({
      nome: "Ração",
      categoria: "Rações",
      preco: 60,
      estoque: 10,
      criador: parceiro._id,
    });
    await Cupom.create({
      codigo: "PET10",
      descricao: "10%",
      tipo: "porcentagem",
      valor: 10,
      valorMinimo: 0,
      limiteUsos: 5,
      dataValidade: new Date(Date.now() + 7 * 86400000),
      criador: parceiro._id,
    });

    await request(app)
      .post("/api/carrinho/adicionar")
      .set(auth(cliente))
      .send({ produtoId: produto._id.toString(), quantidade: 2 });

    const res = await request(app)
      .post("/api/pedidos/criar")
      .set(auth(cliente))
      .send({
        endereco: { rua: "Rua A", numero: "1", cidade: "SP" },
        metodoPagamento: "pix",
        cupomCodigo: "PET10",
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.pedido.desconto, 12);

    const atualizado = await Produto.findById(produto._id);
    assert.equal(atualizado.estoque, 8);

    const carrinho = await Carrinho.findOne({ usuario: cliente._id });
    assert.equal(carrinho.itens.length, 0);
  });

  it("devolve o estoque ao cancelar o pedido", async () => {
    const produto = await Produto.create({
      nome: "Ração",
      categoria: "Rações",
      preco: 60,
      estoque: 10,
      criador: parceiro._id,
    });
    const pedido = await Pedido.create({
      usuario: cliente._id,
      itens: [
        {
          produto: produto._id,
          nome: produto.nome,
          preco: 60,
          quantidade: 2,
          subtotal: 120,
        },
      ],
      endereco: { rua: "Rua A", numero: "1", cidade: "SP" },
      pagamento: { metodo: "pix", status: "pendente" },
      status: "pendente",
      subtotal: 120,
      total: 120,
    });
    await Produto.findByIdAndUpdate(produto._id, { $inc: { estoque: -2 } });

    const res = await request(app)
      .put(`/api/pedidos/${pedido._id}/cancelar`)
      .set(auth(cliente));

    assert.equal(res.status, 200);
    const atualizado = await Produto.findById(produto._id);
    assert.equal(atualizado.estoque, 10);
  });

  it("bloqueia outro cliente de cancelar um pedido alheio", async () => {
    const produto = await Produto.create({
      nome: "Ração",
      categoria: "Rações",
      preco: 60,
      estoque: 10,
      criador: parceiro._id,
    });
    const pedido = await Pedido.create({
      usuario: cliente._id,
      itens: [
        {
          produto: produto._id,
          nome: produto.nome,
          preco: 60,
          quantidade: 1,
          subtotal: 60,
        },
      ],
      endereco: { rua: "Rua A", numero: "1", cidade: "SP" },
      pagamento: { metodo: "pix", status: "pendente" },
      status: "pendente",
      subtotal: 60,
      total: 60,
    });

    const res = await request(app)
      .put(`/api/pedidos/${pedido._id}/cancelar`)
      .set(auth(outroCliente));

    assert.equal(res.status, 403);
  });
});

// ---------------------------------------------------------------------------
// Uploads
// ---------------------------------------------------------------------------
describe("Uploads", () => {
  it("aceita imagem PNG com conteúdo válido", async () => {
    const res = await request(app)
      .post("/api/produtos")
      .set(auth(parceiro))
      .field("nome", "Produto com foto")
      .field("categoria", "Acessórios")
      .field("preco", "25")
      .attach("imagem", pngValido, {
        filename: "foto.png",
        contentType: "image/png",
      });

    assert.equal(res.status, 201);
    assert.match(res.body.imagem, /\/uploads\/produtos\/produto-/);
  });

  it("rejeita arquivo cujo conteúdo não é imagem, apesar do mimetype", async () => {
    const res = await request(app)
      .post("/api/produtos")
      .set(auth(parceiro))
      .field("nome", "Produto falso")
      .field("categoria", "Acessórios")
      .field("preco", "25")
      .attach("imagem", Buffer.from("nao sou uma imagem"), {
        filename: "falso.png",
        contentType: "image/png",
      });

    assert.equal(res.status, 400);
  });

  it("rejeita mimetype não permitido", async () => {
    const res = await request(app)
      .post("/api/produtos")
      .set(auth(parceiro))
      .field("nome", "Produto texto")
      .field("categoria", "Acessórios")
      .field("preco", "25")
      .attach("imagem", Buffer.from("<script>alert(1)</script>"), {
        filename: "arquivo.html",
        contentType: "text/html",
      });

    assert.equal(res.status, 400);
  });
});

// ---------------------------------------------------------------------------
// Tratamento de erros e requisições inválidas
// ---------------------------------------------------------------------------
describe("Tratamento de erros", () => {
  it("retorna 404 para rota inexistente", async () => {
    const res = await request(app).get("/api/rota-que-nao-existe");
    assert.equal(res.status, 404);
  });

  it("retorna 400 para JSON malformado", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .set("Content-Type", "application/json")
      .send('{"email": ');

    assert.equal(res.status, 400);
  });

  it("bloqueia operadores do MongoDB no corpo da requisição", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .send({ email: { $ne: null }, password: "x" });

    assert.equal(res.status, 400);
  });

  it("escapa caracteres especiais na busca de produtos", async () => {
    await Produto.create({
      nome: "Ração",
      categoria: "Rações",
      preco: 50,
      criador: parceiro._id,
    });

    const res = await request(app).get(
      "/api/produtos?q=" + encodeURIComponent("("),
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.length, 0);
  });

  it("mantém o identificador de rota inválido como 400 em recursos privados", async () => {
    const res = await request(app)
      .get("/api/pedidos/abc")
      .set(auth(cliente));

    assert.equal(res.status, 400);
  });
});

describe("Sanidade do banco de testes", () => {
  it("está conectado a uma instância isolada em memória", async () => {
    assert.equal(mongoose.connection.readyState, 1);
    assert.match(mongoose.connection.name, /pethub-test/);
  });
});
