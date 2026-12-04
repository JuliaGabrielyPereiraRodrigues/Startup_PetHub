# PetHub

Plataforma full-stack que reúne serviços e comércio do universo pet em um só lugar: marketplace de produtos, catálogo de serviços, agendamento com adestradores, gestão de pets e vacinas, chat e painel para parceiros.

Projeto desenvolvido para a disciplina de Startups, com foco em demonstrar um fluxo completo de produto: autenticação, perfis distintos, catálogo, carrinho, pedidos, cupons, agendamentos e notificações.

## Funcionalidades

- **Marketplace** de produtos com carrinho, controle de estoque e cupons de desconto.
- **Catálogo de serviços** (banho, tosa, veterinário, hospedagem etc.).
- **Agendamento** de serviços e de sessões com adestradores.
- **Gestão de pets** com histórico de vacinas e alertas de próxima dose.
- **Avaliações** de produtos e serviços.
- **Chat** entre clientes e parceiros/adestradores.
- **Painel do parceiro** para gerenciar ofertas, pedidos e cupons.
- **Histórico** unificado de agendamentos, pedidos e vacinas.
- **Notificações** de agendamentos, pedidos e vacinas (atualização por polling).
- **Autenticação com JWT** e dois perfis: `cliente` e `parceiro`.

## Stack

| Camada | Tecnologias |
|---|---|
| Back-end | Node.js (ESM), Express 5, Mongoose 8, JWT, bcryptjs, multer, node-cron |
| Front-end | React 19, React Router 7, Vite 6, react-icons |
| Banco | MongoDB (local ou Atlas) |

## Estrutura do repositório

```
PetHub/main/
├── back-end/
│   ├── config/          # conexão com o MongoDB
│   ├── domain/          # um módulo por entidade (model + routes)
│   ├── jobs/            # cron de verificação de vacinas
│   ├── middleware/      # autenticação, upload e rate limit
│   ├── scripts/         # seeds do banco
│   ├── test/            # testes com node:test
│   └── index.js         # bootstrap do servidor
└── front-end/
    └── src/
        ├── components/  # Header, Notificações, RotaPrivada
        ├── pages/       # telas da aplicação
        └── services/    # configuração central da API
```

## Pré-requisitos

- **Node.js 20 ou superior** (Express 5, Vite 6 e React 19 não são suportados em versões antigas).
- npm.
- MongoDB local ou uma instância no MongoDB Atlas.

## Instalação

### 1. Back-end

```bash
cd PetHub/main/back-end
npm install
cp .env.example .env   # no Windows: copy .env.example .env
```

Edite o `.env` e preencha:

```env
PORT=3000
MONGO_URL=mongodb://127.0.0.1:27017/pethub
JWT_SECRET=um-segredo-longo-e-aleatorio
FRONTEND_URL=http://localhost:5173
```

> Para gerar um `JWT_SECRET` seguro:
> `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Opcionalmente, popule o banco com dados de exemplo:

```bash
npm run seed
```

Inicie o servidor:

```bash
npm run dev    # desenvolvimento (auto-reload)
npm start      # execução simples
```

API disponível em `http://localhost:3000`.

### 2. Front-end

```bash
cd PetHub/main/front-end
npm install
cp .env.example .env   # no Windows: copy .env.example .env
npm run dev
```

Aplicação disponível em `http://localhost:5173`. A variável `VITE_API_URL` aponta para o back-end.

## Scripts

**Back-end**

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor com `node --watch` |
| `npm start` | Servidor em modo simples |
| `npm run seed` | Popula o banco com dados de exemplo |
| `npm test` | Testes de integração e de middleware (`node --test`) |
| `npm run format` | Formatação com Prettier |

**Front-end**

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Build de produção |
| `npm run preview` | Pré-visualização do build |
| `npm run lint` | Análise estática com ESLint |
| `npm run format` | Formatação com Prettier |

## Segurança

- Credenciais e o segredo JWT são lidos **exclusivamente** de variáveis de ambiente; nenhum valor real está versionado. O servidor não inicia sem `MONGO_URL` e `JWT_SECRET`.
- Rotas de escrita de produtos e serviços exigem autenticação e perfil `parceiro`, com verificação de propriedade do recurso.
- Pets, agendamentos, pedidos, cupons, notificações e mensagens só são acessíveis ao próprio usuário (ou ao parceiro responsável pelo recurso).
- Corpo, query e parâmetros são sanitizados contra operadores do MongoDB (`$`/`.`) e buscas textuais escapam caracteres de regex.
- Identificadores de rota são validados antes do Mongoose (retorno `400` em vez de erro interno).
- Login com limite de tentativas por IP; cabeçalhos básicos de segurança e CORS configurável.
- Uploads aceitam apenas imagens (JPEG, PNG, GIF, WebP) e PDF no chat, com extensão derivada do MIME type, limite de 5 MB e validação dos *magic numbers* do conteúdo real do arquivo.

> **Importante:** se este projeto já foi publicado com um `.env` ou credenciais reais em algum momento, revogue a senha do banco e gere um novo `JWT_SECRET`.

## Testes

O back-end usa o test runner nativo do Node (`node --test`) com `supertest` e `mongodb-memory-server`, ou seja, os testes rodam contra um **MongoDB em memória isolado** — nenhum dado ou credencial de produção é usado.

```bash
cd PetHub/main/back-end
npm test
```

Cobrem cadastro/login, tokens válidos e inválidos, permissões de cliente e parceiro, CRUD de produtos e serviços com controle de propriedade, pets e vacinas, agendamentos e transições de status, cupons, carrinho, pedido com baixa/devolução de estoque, uploads válidos e inválidos, além de erros de requisição (JSON malformado, injeção de operadores, IDs inválidos e 404).

> Na primeira execução, o `mongodb-memory-server` baixa uma versão local do MongoDB para rodar os testes; é necessário acesso à internet apenas nesse primeiro momento.

## Limitações conhecidas

- As notificações usam **polling** periódico, não WebSocket.
- O token JWT é guardado no `localStorage` do navegador (padrão simples para projeto acadêmico). Em produção, o recomendado é cookie `httpOnly` + `SameSite`.
- As rotas privadas do front-end são uma guarda de interface; a autorização efetiva acontece no back-end.
- Imagens são armazenadas em disco local (`uploads/`); em produção, use um serviço de objetos.
- Os testes de integração cobrem os fluxos principais da API, mas não há testes de interface (E2E no navegador) nem de carga.

## Licença

[MIT](LICENSE).

## Equipe

Projeto acadêmico desenvolvido por:

- **Product Owner:** Mª Eduarda
- **Scrum Master:** Júlia
- **Desenvolvimento:** Vinicius, Rafael, Juan, Pedro
- **Design:** Vinicius
- **Pesquisa de mercado:** João Vieira
