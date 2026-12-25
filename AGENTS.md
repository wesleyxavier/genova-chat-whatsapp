# AGENTS.md — `genova-chat-whatsapp`

Guia operacional para agentes de código neste repositório.

## 1. Visão Geral e Convenções de Idioma

- **Projeto:** `genova-chat-whatsapp` (`0.1.0` — Meta 1).
- **Código:** 100% em inglês (nomes de arquivos, símbolos, rotas internas, testes e comentários técnicos).
- **Documentação:** `README.md`, `AGENTS.md` e `docs/` em PT-BR com termos técnicos em inglês.
- **Estilo:** Clean Architecture, Atomic Design no frontend e zero strings de UI hardcoded.

## 2. Stack e Arquitetura

- **Backend (`apps/api/`):** Rust + Axum + SQLx (PostgreSQL) + MongoDB.
  - Núcleo `BotEngine` canal-agnóstico (`IncomingMessage` -> `BotReply`).
  - Camadas: menu determinístico (PostgreSQL) -> handoff humano (`wa.me` + `vCard`) -> FAQ (PostgreSQL FTS) -> fallback IA (`AiResponderPort`, controlado por `AI_FALLBACK_ENABLED`).
  - Estado de sessão e idempotência de webhook no MongoDB com TTL.
  - Migrations em `apps/api/migrations/*.sql` devem ser normalizadas para `LF` no build Docker.
- **Frontend (`apps/web/`):** Vite + React 19 + TypeScript + Tailwind CSS + PWA.
  - Páginas públicas sem login (`/` e `/privacidade`).
  - i18n obrigatório em `pt-BR`, `en-US` e `es-ES`.
  - Atomic Design: `atoms/`, `molecules/`, `organisms/`.
  - Design System **Estilo B IPB**: fundo `#F6F7F6`, cards `#FFFFFF`, primário `#2F7D5B` / hover `#1F6B4A`, tipografia `Inter`, tema claro.
- **Emulador WhatsApp (`apps/whatsapp-emulator/`):** Node.js 22 sem dependências externas (apenas `node:http`, `node:crypto`, `node:test`).
  - Simula Graph API `POST /v21.0/:phoneNumberId/messages`.
  - Dispara webhooks assinados com HMAC-SHA256 (`X-Hub-Signature-256`) em `POST /emulator/simulate-inbound`.
- **Docker Local (`docker/`):** `Dockerfile` multi-stage + `compose.app.yml` (`postgres`, `mongo`, `whatsapp-emulator`, `app`) + `scripts/docker-up.ps1`.

## 3. Segurança e Higiene de Repositório

- Nunca leia, imprima, exiba ou commite arquivos `.env`, `.env.local` ou `.env.*`.
- Nunca exiba valores de tokens, `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN` ou `DATABASE_URL` em logs ou scripts.
- Nunca pule o hook `.git/hooks/pre-commit` e nunca use `--no-verify`.
- Nunca crie `CLAUDE.md`, `GEMINI.md`, `.genova-version` ou pastas `.agents/`, `.claude/`, `.codex/`, `.gemini/`.
- Backups locais `*.bak.*` e `worktrees/` devem permanecer no `.gitignore`.

## 4. Comandos Úteis

```powershell
# Testes do emulador WhatsApp
node --test apps/whatsapp-emulator/src/server.test.js

# Subir ambiente Docker local
.\scripts\docker-up.ps1

# Encerrar ambiente Docker local
.\scripts\docker-up.ps1 -Down
```

## 5. Fluxo Obrigatório (Branch, Worktree, Docker, PR e Cleanup)

1. **Branch e Worktree**
   - Crie toda feature em worktree isolada com base em `develop`:
     ```powershell
     git fetch origin
     git worktree add worktrees/feature-<nome> -b feature/<nome> origin/develop
     ```
   - Nunca commite diretamente em `main` ou `develop`.

2. **Desenvolvimento e Migrations**
   - Para alterar dados ou schema PostgreSQL, crie sempre uma nova migration numerada em `apps/api/migrations/000X_<descricao>.sql`.
   - Nunca edite migrations já aplicadas (evita erro de checksum no SQLx).
   - Mantenha o chatbot (`FloatingChatLauncher`) desacoplado das páginas (`HomePage`, `PrivacyPage`), montado em `apps/web/src/presentation/App.tsx`.

3. **Testes e Docker Local (antes de qualquer commit/PR)**
   - Frontend: execute `npm run typecheck`, `npm test` e `npm run build` em `apps/web`.
   - Docker: atualize apenas o serviço `app` após mudanças de código:
     ```powershell
     docker compose -f docker/compose.app.yml up -d --build --no-deps app
     ```
   - Valide `http://127.0.0.1:3002/api/health` e `http://127.0.0.1:3002/api/public/church`.

4. **Commit, Push e PR (somente com autorização explícita)**
   - Nunca use `--no-verify`; o hook `.git/hooks/pre-commit` deve executar.
   - Nunca adicione `.env*`, `node_modules/`, `target/`, `*.bak.*` ou `apps/web/test-results/`.
   - Envie a branch `feature/<nome>` e abra PR para `develop`:
     ```powershell
     git push -u origin feature/<nome>
     gh pr create --base develop --head feature/<nome>
     ```
   - Para release em produção, abra PR de `develop` para `main`.

5. **Pós-Merge e Limpeza do Worktree (Windows + Docker)**
   - Sincronize `develop` e `main` com `git fetch origin`.
   - Antes de excluir o worktree, recrie o `whatsapp-emulator` a partir da raiz do repositório para liberar o bind mount:
     ```powershell
     docker compose -f docker/compose.app.yml up -d --no-build --force-recreate whatsapp-emulator
     git worktree remove --force worktrees/feature-<nome>
     git worktree prune
     ```
   - Confirme com `git worktree list` que restou apenas o repositório raiz e que a pasta `worktrees/` foi removida.
