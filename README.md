# BankFlow Frontend

[![CI](https://github.com/mfjaconis/bankflow-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/mfjaconis/bankflow-frontend/actions/workflows/ci.yml)

Frontend Angular do **BankFlow** — plataforma bancária integrada ao API Gateway do backend em [`bankflow`](../bankflow).

## Stack

| Item | Tecnologia |
|------|------------|
| Framework | Angular 19 (standalone) |
| UI | Angular Material + CDK |
| Estilo | SCSS |
| HTTP | HttpClient + interceptors funcionais |
| Estado | Services + Angular Signals |

## Pré-requisitos

- Node.js 20+
- npm
- Backend BankFlow rodando (API Gateway em `http://localhost:8080`)

### Subir o backend

Na raiz do projeto backend (`c:\Projects\bankflow`):

```powershell
docker compose up -d
```

Em seguida, inicie os serviços Java nesta ordem: `account-service` → `auth-service` → `transfer-service` → `api-gateway`.

Documentação completa: [bankflow/README.md](../bankflow/README.md)

## Instalação e execução

```powershell
cd c:\Projects\bankflow-frontend
npm install
npm start
```

Acesse: [http://localhost:4200](http://localhost:4200)

O `ng serve` usa `proxy.conf.json` para redirecionar `/api` → `http://localhost:8080`, contornando a ausência de CORS no gateway em desenvolvimento.

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm start` | Servidor de desenvolvimento (`ng serve`) |
| `npm run build` | Build de produção |
| `npm test` | Testes unitários (Karma, modo watch) |
| `npm run test:ci` | Testes unitários headless (usado no CI) |

## CI

GitHub Actions em [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

- Dispara em `push` e `pull_request` na branch `main`
- `npm ci` → `npm run build` → `npm run test:ci` (Chrome headless)

## Funcionalidades

- **Autenticação** — registro, login, refresh token automático, logout
- **Dashboard** — saldo e dados da conta principal
- **Contas** — detalhes, extrato (ledger) e abertura de nova conta
- **Transferências** — criação com `Idempotency-Key` e polling de status (`PENDING` → `COMPLETED`/`FAILED`)
- **Perfil** — dados do usuário (`/auth/me`)

## Rotas

| Rota | Descrição |
|------|-----------|
| `/login` | Login |
| `/register` | Cadastro |
| `/dashboard` | Painel principal |
| `/accounts/:id` | Detalhes da conta |
| `/accounts/:id/statement` | Extrato |
| `/transfers/new` | Nova transferência |
| `/transfers/:id` | Status da transferência |
| `/profile` | Perfil e logout |

## Arquitetura

```
src/app/
├── core/           # Auth, guards, interceptors, models, API services
├── shared/         # Componentes, pipes e validators reutilizáveis
├── layout/         # MainLayout (toolbar/sidenav) e AuthLayout
└── features/       # auth, dashboard, accounts, transfers, profile
```

### Integração com a API

- Base URL (dev): `/api` (proxy → gateway `:8080`)
- JWT injetado via `auth.interceptor`
- Renovação silenciosa em `401` via `refresh.interceptor`
- `accountId` resolvido e validado após login (registro retorna `accountId`; login não)

## Build de produção

```powershell
npm run build
```

Artefatos gerados em `dist/bankflow-frontend/`. Configure `apiUrl` em `src/environments/environment.prod.ts` para apontar ao gateway em produção.

## Recursos

- [Angular CLI](https://angular.dev/tools/cli)
- [Angular Material](https://material.angular.io/)
- [Swagger do gateway](http://localhost:8080/swagger-ui.html)
