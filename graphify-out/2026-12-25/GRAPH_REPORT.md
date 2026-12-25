# Graph Report - feature-0.1.0-meta1  (2026-12-25)

## Corpus Check
- 94 files · ~27,308 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 622 nodes · 1262 edges · 39 communities (38 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c828a871`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useI18n
- AppState
- PortError
- chat.ts
- bot.rs
- InMemoryKnowledgeRepository
- messages.rs
- devDependencies
- Backlog Rastreável — Meta 1 (`genova-chat-whatsapp` `0.1.0`)
- AppConfig
- process_message.rs
- church.ts
- I18nContext.tsx
- SessionState
- compilerOptions
- PRD — Migração do Número de Celular da Igreja para Chatbot (WhatsApp Cloud API)
- whatsapp_webhook.rs
- server.js
- scripts
- package.json
- Design System — Estilo B IPB (`genova-chat-whatsapp` `0.1.0`)
- AGENTS.md — `genova-chat-whatsapp`
- health.rs
- public-home-and-webchat.spec.ts

## God Nodes (most connected - your core abstractions)
1. `PortError` - 36 edges
2. `useI18n()` - 25 edges
3. `AppState` - 21 edges
4. `ProcessMessageUseCase` - 19 edges
5. `ChurchProfile` - 19 edges
6. `compilerOptions` - 18 edges
7. `InMemoryKnowledgeRepository` - 17 edges
8. `Locale` - 15 edges
9. `FaqEntry` - 14 edges
10. `BotReply` - 13 edges

## Surprising Connections (you probably didn't know these)
- `verify_webhook()` --calls--> `constant_time_str_eq()`  [INFERRED]
  apps/api/src/presentation/routes/whatsapp_webhook.rs → apps/api/src/infrastructure/whatsapp/signature.rs
- `main()` --calls--> `build_router()`  [INFERRED]
  apps/api/src/main.rs → apps/api/src/presentation/router.rs
- `I18nProviderProps` --references--> `Locale`  [EXTRACTED]
  apps/web/src/i18n/I18nContext.tsx → apps/web/src/domain/entities/chat.ts
- `main()` --calls--> `build_router()`  [INFERRED]
  apps/api/api/axum.rs → apps/api/src/presentation/router.rs
- `match_faq()` --calls--> `normalize_text()`  [INFERRED]
  apps/api/src/application/process_message.rs → apps/api/src/application/messages.rs

## Import Cycles
- None detected.

## Communities (39 total, 1 thin omitted)

### Community 0 - "useI18n"
Cohesion: 0.07
Nodes (45): QuickReplyOption, ReplyBlock, useI18n(), Badge(), BadgeProps, BadgeTone, toneStyles, Button() (+37 more)

### Community 1 - "AppState"
Cohesion: 0.08
Nodes (43): GetPublicChurchUseCase, Arc, Self, String, HandleWhatsAppWebhookUseCase, Arc, Option, Result (+35 more)

### Community 2 - "PortError"
Cohesion: 0.08
Nodes (37): AddressInfo, Announcement, ChurchProfile, FaqEntry, String, Vec, SecretaryContact, ServiceSchedule (+29 more)

### Community 3 - "chat.ts"
Cohesion: 0.11
Nodes (24): ChatService, createBotMessage(), createMessageId(), createSessionId(), createUserMessage(), trimMessages(), ChatApiError, ChatApiResponse (+16 more)

### Community 4 - "bot.rs"
Cohesion: 0.11
Nodes (20): BotReply, ContactCard, IncomingMessage, Locale, QuickReplyOption, ReplyBlock, ReplySource, Option (+12 more)

### Community 5 - "InMemoryKnowledgeRepository"
Cohesion: 0.13
Nodes (21): BotEvent, MenuNode, Locale, Option, default_church_profile(), default_faq_entries(), default_menu_nodes(), InMemoryIdempotencyStore (+13 more)

### Community 6 - "messages.rs"
Cohesion: 0.12
Nodes (21): Result, ai_unavailable_text(), back_to_menu_label(), build_wa_url(), fallback_text(), follow_up_prompt(), handoff_description(), handoff_intro() (+13 more)

### Community 7 - "devDependencies"
Cohesion: 0.07
Nodes (29): dependencies, lucide-react, react, react-dom, devDependencies, jsdom, @playwright/test, tailwindcss (+21 more)

### Community 8 - "Backlog Rastreável — Meta 1 (`genova-chat-whatsapp` `0.1.0`)"
Cohesion: 0.07
Nodes (29): 1. Resumo de Premissas e Perguntas em Aberto, 2. Mapa de Dependências entre Épicos, Backlog Rastreável — Meta 1 (`genova-chat-whatsapp` `0.1.0`), EP-001 — Fundação do Projeto e Governança Genova (`0.1.0`), EP-002 — API Bot Centralizadora (Canal-Agnóstica + WhatsApp Cloud API), EP-003 — Tela Geral Pública Sem Login e Chatbot Web (PWA), EP-004 — Migração Segura do Número Oficial da Igreja (WhatsApp Cloud API), FT-001 — Bootstrap do Repositório (`genova-new-project`) (+21 more)

### Community 9 - "AppConfig"
Cohesion: 0.12
Nodes (20): main(), Result, AppConfig, non_empty_env(), Option, Self, String, main() (+12 more)

### Community 10 - "process_message.rs"
Cohesion: 0.15
Nodes (21): normalize_text(), build_follow_up_options(), build_menu_options(), is_handoff_trigger(), is_reset_command(), match_faq(), match_menu_node(), Option (+13 more)

### Community 11 - "church.ts"
Cohesion: 0.16
Nodes (15): loadChurchInfo(), ChurchAddress, ChurchAnnouncement, ChurchInfo, ChurchSchedule, SecretaryContact, ChurchRepository, ChurchApiRepository (+7 more)

### Community 12 - "I18nContext.tsx"
Cohesion: 0.15
Nodes (13): I18nContext, I18nContextValue, I18nProvider(), I18nProviderProps, resolveInitialLocale(), SUPPORTED_LOCALES, translations, TranslationDictionary (+5 more)

### Community 13 - "SessionState"
Cohesion: 0.19
Nodes (13): SessionState, connect_mongo_database(), MongoIdempotencyStore, MongoRateLimiter, MongoSessionStore, Option, Result, Self (+5 more)

### Community 14 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 15 - "PRD — Migração do Número de Celular da Igreja para Chatbot (WhatsApp Cloud API)"
Cohesion: 0.11
Nodes (18): 1.1 Dá para testar sem usar conta Meta Business?, 1.2 Consigo testar num número pessoal pré-pago?, 1. Respostas Diretas às Dúvidas Iniciais, 2. Objetivo e Escopo do PRD, 3.1 Administrativos e Institucionais (Igreja), 3.2 Técnicos (Desenvolvimento e Infraestrutura), 3. Pré-requisitos, 4. Fluxo de Transição (Visão Geral) (+10 more)

### Community 16 - "whatsapp_webhook.rs"
Cohesion: 0.20
Nodes (13): constant_time_str_eq(), Option, verify_whatsapp_signature(), receive_webhook(), IntoResponse, Option, Query, State (+5 more)

### Community 17 - "server.js"
Cohesion: 0.29
Nodes (8): buildInboundWebhookPayload(), createEmulatorServer(), DEFAULT_PORT, readJsonBody(), renderConsoleHtml(), sendJson(), signWebhookPayload(), summarizeOutboundPayload()

### Community 18 - "scripts"
Cohesion: 0.18
Nodes (10): name, packageManager, private, scripts, emulator:start, emulator:test, web:build, web:dev (+2 more)

### Community 19 - "package.json"
Cohesion: 0.20
Nodes (9): engines, node, name, private, scripts, start, test, type (+1 more)

### Community 20 - "Design System — Estilo B IPB (`genova-chat-whatsapp` `0.1.0`)"
Cohesion: 0.25
Nodes (7): 1. Princípios Visuais, 2. Paleta de Cores (Tokens), 3. Tipografia, 4. Espaçamento, Bordas e Elevação, 5. Componentes Principais (Atomic Design), 6. Acessibilidade e Responsividade, Design System — Estilo B IPB (`genova-chat-whatsapp` `0.1.0`)

### Community 21 - "AGENTS.md — `genova-chat-whatsapp`"
Cohesion: 0.33
Nodes (5): 1. Visão Geral e Convenções de Idioma, 2. Stack e Arquitetura, 3. Segurança e Higiene de Repositório, 4. Comandos Úteis, AGENTS.md — `genova-chat-whatsapp`

### Community 22 - "health.rs"
Cohesion: 0.83
Nodes (3): health(), HealthResponse, Json

## Knowledge Gaps
- **127 isolated node(s):** `MOCK_CHURCH`, `name`, `private`, `version`, `type` (+122 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AppState` connect `AppState` to `whatsapp_webhook.rs`, `AppConfig`, `process_message.rs`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `PortError` connect `PortError` to `AppState`, `bot.rs`, `InMemoryKnowledgeRepository`, `messages.rs`, `process_message.rs`, `SessionState`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Why does `ProcessMessageUseCase` connect `AppState` to `process_message.rs`, `PortError`, `messages.rs`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **What connects `MOCK_CHURCH`, `name`, `private` to the rest of the system?**
  _127 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useI18n` be split into smaller, more focused modules?**
  _Cohesion score 0.06923076923076923 - nodes in this community are weakly interconnected._
- **Should `AppState` be split into smaller, more focused modules?**
  _Cohesion score 0.0777323202805377 - nodes in this community are weakly interconnected._
- **Should `PortError` be split into smaller, more focused modules?**
  _Cohesion score 0.08106219426974144 - nodes in this community are weakly interconnected._