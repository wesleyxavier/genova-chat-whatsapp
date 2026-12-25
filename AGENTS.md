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
