# PetHub — Front-end

Interface React do PetHub (marketplace, serviços, agendamentos, pets, chat e painel do parceiro).

## Executar

```bash
npm install
copy .env.example .env   # Windows
npm run dev
```

A aplicação roda em `http://localhost:5173` e consome a API definida em `VITE_API_URL`
(padrão: `http://localhost:3000`). O endereço da API fica centralizado em `src/services/api.js`.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Ambiente de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Pré-visualização do build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

Documentação completa na raiz do repositório.
