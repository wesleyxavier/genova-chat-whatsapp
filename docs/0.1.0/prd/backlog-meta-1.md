# Backlog Rastreável — Meta 1 (`genova-chat-whatsapp` `0.1.0`)

> **Fontes rastreadas:**
> - **PRD-MIG:** [prd_whatsapp_number_migration.md](file:///C:/Users/User/.gemini/antigravity/brain/3361f7f2-2b8c-468c-af60-597ffa9f6237/prd_whatsapp_number_migration.md)
> - **PLAN-M1:** [implementation_plan.md](file:///C:/Users/User/.gemini/antigravity/brain/3361f7f2-2b8c-468c-af60-597ffa9f6237/implementation_plan.md)
> - **GOV-GENOVA:** Skill `genova-new-project` (`v1.2.0`)

---

## 1. Resumo de Premissas e Perguntas em Aberto

### Premissas Fechadas
- **Canal WhatsApp:** WhatsApp Cloud API (oficial da Meta), desenvolvendo no número de teste gratuito da Meta.
- **Handoff humano (Meta 1):** redirecionamento via link `wa.me` + cartão de contato (`vCard`) para o número da secretaria/responsável.
- **Motor de respostas:** híbrido (menu determinístico + busca FAQ no PostgreSQL + fallback IA).
- **Stack:** idêntica ao `genova.choirmember` — `apps/api/` (Rust + Axum + `vercel_runtime` v2), `apps/web/` (Vite + React 19 + Tailwind CSS + PWA Serwist + i18n `pt-BR`/`en-US`/`es-ES`), PostgreSQL (Supabase/SQLx) + MongoDB, Docker local (`http://localhost:3001`), identidade visual IPB **Estilo B**.
- **Governança Genova:** `openspec/`, hook `pre-commit` (Graphify), `.gitignore`, `.graphifyignore`, `docs/0.1.0/{prd,design}/`, `AGENTS.md`, `README.md`, `.genova`, branch `develop` a partir de `main`.

### Perguntas em Aberto (Bloqueiam DoR e Estimativa Final das US marcadas)
1. **Q1 — Provedor de LLM (`AiResponderPort`):** usar Gemini API, OpenAI, Groq, ou entregar Meta 1 inicialmente com Menu + FAQ textual (`AI_FALLBACK_ENABLED=false`)? *(Impacta `US-005`)*
2. **Q2 — Dados reais da igreja:** usar placeholders editáveis no seed inicial ou já cadastrar horários, endereço, avisos e número real da secretaria? *(Impacta `US-004`, `US-009`, `US-012`)*
3. **Q3 — Fase 2 (Pré-pago de homologação):** a liderança quer validar em chip pré-pago `+55` antes da virada ou migrar direto do Sandbox Meta para o número oficial da igreja? *(Impacta `US-012`)*

---

## 2. Mapa de Dependências entre Épicos

```mermaid
flowchart LR
    EP1["EP-001<br/>Fundação Genova 0.1.0"] --> EP2["EP-002<br/>API Bot Centralizadora"]
    EP1 --> EP3["EP-003<br/>Tela Geral + WebChat PWA"]
    EP2 --> EP3
    EP2 --> EP4["EP-004<br/>Migração Número WhatsApp"]
    EP3 --> EP4
```

---

## EP-001 — Fundação do Projeto e Governança Genova (`0.1.0`)

- **Objetivo:** estabelecer esqueleto padronizado Genova, automação de grafo, fluxo de spec e ambiente Docker local 100% reproduzível antes de escrever código de domínio.
- **KPI de Sucesso:** `audit.ps1` com 100% dos itens obrigatórios em estado `existe`/`criado`, `graphify-out/graph.json` gerado, `.genova` válido e stack local subindo em `http://localhost:3001`.
- **Fora de Escopo:** lógica de negócio do bot, deploy em produção na Vercel e registro de número na Meta.

### FT-001 — Bootstrap do Repositório (`genova-new-project`)
- **Escopo:** hook `pre-commit`, `openspec/`, `.gitignore`, `.graphifyignore`, Docker local, `AGENTS.md`, `README.md` (com backup `.bak`), `docs/0.1.0/{prd,design}/`, primeiro grafo, `.genova`, commit inicial em `main` e criação da branch `develop`.
- **NFRs:** zero credenciais/segredos versionados; zero criação manual de `CLAUDE.md`/`GEMINI.md`/`.genova-version`/`.agents/`.

#### US-001 — Configurar governança base, ignores, hook e documentação SemVer `0.1.0`
- **História:** Como pessoa desenvolvedora, quero inicializar a estrutura padrão Genova (`openspec/`, hook `pre-commit`, ignores, `AGENTS.md`, `README.md`, `docs/0.1.0/`), para garantir conformidade com o ecossistema desde o primeiro commit.
- **Rastreabilidade:** `GOV-GENOVA` (Etapas 2.1–3.5, Regras 3, 10, 11, 14, 15, 16) · `PLAN-M1` (Seção 1)
- **Dependências:** nenhuma · **Bloqueia:** `US-002`, `US-003`, `US-009`
- **INVEST / DoR:** ✅ Independente, Negociável, Valiosa, Estimável, Pequena, Testável · DoR OK
- **Estimativa (Fibonacci):** `3`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` o repositório `genova-chat-whatsapp` em `main` contendo apenas `README.md`
    - `When` o bootstrap `genova-new-project` é executado com confirmação do usuário
    - `Then` existem `.git/hooks/pre-commit` idêntico a `assets/pre-commit`, `openspec/`, `.gitignore` (cobrindo `.env`, `.env.*`, `.mcp.json`, `.claude/settings.local.json`), `.graphifyignore`, `graphify-out/graph.json`, `AGENTS.md`, `docs/0.1.0/prd/` (com o PRD de migração), `docs/0.1.0/design/` e `.genova` válido.
  - **Erro / Exceção (arquivo existente):**
    - `Given` que `README.md` já existe na raiz com 1 linha
    - `When` o usuário escolhe expandir `README.md` para o template padrão
    - `Then` um backup `README.md.bak.<timestamp>` é criado antes da gravação e nenhum arquivo existente é sobrescrito silenciosamente.
  - **Borda (commit e segredos):**
    - `Given` que os arquivos iniciais estão prontos para o commit em `main`
    - `When` `git status` detecta um arquivo `.env` ou `.mcp.json` não ignorado ou o usuário responde de forma ambígua ("parece bom")
    - `Then` o commit é bloqueado e a branch `develop` não é criada até correção e "sim" explícito.

#### US-002 — Subir ambiente local Docker (PostgreSQL + MongoDB + App)
- **História:** Como pessoa desenvolvedora, quero subir PostgreSQL, MongoDB e o container `app` com um único script PowerShell, para desenvolver e testar toda a stack offline sem dependências locais de banco.
- **Rastreabilidade:** `PLAN-M1` (Seção 1 — Docker local) · `GOV-GENOVA` (Etapa 2.5)
- **Dependências:** `US-001` · **Bloqueia:** `US-003`, `US-006`, `US-008`
- **INVEST / DoR:** ✅ INVEST OK · DoR OK
- **Estimativa (Fibonacci):** `3`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` Docker ativo no host Windows
    - `When` executo `.\scripts\docker-up.ps1`
    - `Then` os serviços `postgres`, `mongo` e `app` iniciam saudáveis e `GET http://localhost:3001/api/health` responde `200 OK`.
  - **Erro / Exceção (CRLF em migrations):**
    - `Given` que `apps/api/migrations/*.sql` foi baixado no Windows com `CRLF`
    - `When` o `docker/Dockerfile` compila a API Rust
    - `Then` as migrations são normalizadas para `LF` antes do `cargo build` e não ocorre mismatch de checksum do SQLx.
  - **Borda (encerramento):**
    - `Given` a stack local em execução
    - `When` executo `.\scripts\docker-up.ps1 -Down`
    - `Then` todos os containers do compose são encerrados sem deixar portas presas.

---

## EP-002 — API Bot Centralizadora (Canal-Agnóstica + WhatsApp Cloud API)

- **Objetivo:** disponibilizar uma única API Rust/Axum (`vercel_runtime` v2 + Docker local) capaz de atender WhatsApp e WebChat com o mesmo motor híbrido de respostas, segurança de webhook e proteção contra abuso.
- **KPI de Sucesso:** latência p95 < 500 ms em menu/FAQ, 100% de webhooks inválidos rejeitados (`401`), 0 respostas duplicadas em reenvios da Meta, cobertura de testes unitários e funcionais >= 80%.
- **Fora de Escopo:** painel de atendimento humano (BOT ↔ HUMANO), disparos ativos em massa e autenticação de usuários.

### FT-002 — Motor Híbrido de Atendimento (`BotEngine`)
- **Escopo:** núcleo desacoplado de canal (`IncomingMessage` → `BotReply`), menu determinístico em Postgres, busca FAQ, handoff `wa.me`/`vCard` e porta `AiResponderPort` para fallback IA.
- **NFRs:** estado de sessão com TTL 24h no MongoDB; telemetria anônima (`bot_events` sem PII/telefone em texto claro); degradação graciosa se LLM falhar.

#### US-003 — Navegar no menu estruturado e resetar sessão por comando global
- **História:** Como visitante ou membro (no WhatsApp ou no site), quero escolher opções numeradas ou botões do menu principal, para obter horários, endereço e avisos da igreja instantaneamente.
- **Rastreabilidade:** `PLAN-M1` (Seção 2.1 — Camada 1 Menu Determinístico) · `PRD-MIG` (Fase 1 e 5)
- **Dependências:** `US-002` · **Bloqueia:** `US-004`, `US-006`, `US-008`
- **INVEST / DoR:** ✅ INVEST OK · DoR OK
- **Estimativa (Fibonacci):** `5`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` uma sessão nova no canal `WhatsApp` ou `WebChat`
    - `When` o usuário envia `"oi"` ou clica na opção `"1"` (Horários de Culto)
    - `Then` o `BotEngine` retorna `ReplySource::Menu` com o texto correspondente do PostgreSQL e os botões de próximo passo, gravando o estado da sessão no MongoDB com TTL de 24h.
  - **Erro / Exceção (opção inexistente):**
    - `Given` uma sessão posicionada no submenu de avisos
    - `When` o usuário envia um `action_id` inválido ou desativado
    - `Then` o `BotEngine` não retorna `500`, informa opção não encontrada e oferece retorno ao menu principal.
  - **Borda (comando global de reset):**
    - `Given` uma sessão em qualquer nível de submenu
    - `When` o usuário envia `"menu"`, `"0"` ou `"inicio"` (case-insensitive)
    - `Then` a sessão retorna imediatamente ao nó raiz e exibe o menu principal.

#### US-004 — Acionar handoff humano via link `wa.me` e `vCard`
- **História:** Como visitante ou membro que precisa de atendimento pastoral ou da secretaria, quero receber o contato direto da secretaria ao solicitar falar com uma pessoa, para continuar a conversa sem depender de um painel humano no MVP.
- **Rastreabilidade:** `PRD-MIG` (Seção 2, Fase 3 e 5) · `PLAN-M1` (Seção 2.1 — Camada 2 Handoff)
- **Dependências:** `US-003` · **Bloqueia:** `US-007`, `US-010`
- **INVEST / DoR:** ⚠️ Depende de `Q2` apenas para número real (pode usar placeholder em dev) · DoR OK com placeholder
- **Estimativa (Fibonacci):** `2`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` `SECRETARY_WHATSAPP_NUMBER` configurado no ambiente
    - `When` o usuário escolhe "Falar com a secretaria" ou envia intenção de atendimento humano
    - `Then` o `BotEngine` retorna `ReplySource::Handoff` contendo `ContactCard` com nome da secretaria, telefone formatado e URL `https://wa.me/<numero>?text=...`.
  - **Erro / Exceção (número não configurado):**
    - `Given` `SECRETARY_WHATSAPP_NUMBER` ausente no ambiente
    - `When` o handoff é acionado
    - `Then` o `BotEngine` retorna mensagem institucional de fallback informando o horário presencial/e-mail da igreja sem quebrar a requisição.
  - **Borda (multi-idioma):**
    - `Given` `locale = "en-US"` ou `"es-ES"`
    - `When` o handoff é acionado
    - `Then` o texto pré-preenchido no link `wa.me` e a legenda do card respeitam o idioma da sessão.

#### US-005 — Responder perguntas livres com busca FAQ e fallback IA (`AiResponderPort`)
- **História:** Como visitante com uma dúvida fora das opções do menu, quero digitar minha pergunta em linguagem natural e receber resposta objetiva baseada no FAQ ou IA restrita aos dados da igreja, para tirar dúvidas sem esperar atendimento humano.
- **Rastreabilidade:** `PLAN-M1` (Seção 2.1 — Camadas 3 e 4) · `PRD-MIG` (Seção 6 — Mitigação de custos)
- **Dependências:** `US-003`, `US-004` · **Bloqueia:** `US-010`
- **INVEST / DoR:** ⚠️ **Bloqueada no DoR por `Q1`** (definir provedor LLM vs. começar com `AI_FALLBACK_ENABLED=false`)
- **Estimativa (Fibonacci):** `A definir após Q1` (estimativa preliminar: `5` com FAQ + porta LLM)
- **Critérios de Aceite (BDD):**
  - **Caminho feliz (FAQ match sem custo de LLM):**
    - `Given` uma entrada ativa em `faq_entries` sobre estacionamento/crianças
    - `When` o usuário pergunta `"tem espaço para crianças no culto?"`
    - `Then` o `BotEngine` resolve via Postgres Full-Text Search (`ReplySource::Faq`) sem chamar `AiResponderPort`.
  - **Caminho feliz (Fallback IA):**
    - `Given` `AI_FALLBACK_ENABLED=true` e nenhuma entrada de FAQ com confiança suficiente
    - `When` o usuário envia pergunta livre sobre a igreja
    - `Then` o `BotEngine` consulta `AiResponderPort` com contexto público restrito e retorna resposta breve (`ReplySource::AiFallback`) acompanhada de botão de handoff.
  - **Erro / Exceção (timeout ou falha do LLM):**
    - `Given` `AiResponderPort` retorna erro HTTP ou excede timeout de `6s`
    - `When` o usuário envia pergunta livre
    - `Then` o `BotEngine` degrada graciosamente retornando mensagem padrão + menu raiz + card da secretaria, registrando erro sem vazar segredos.
  - **Borda (feature flag desligada):**
    - `Given` `AI_FALLBACK_ENABLED=false`
    - `When` o usuário envia pergunta fora do menu/FAQ
    - `Then` o `NoopAiResponder` é usado e o usuário recebe o menu principal + opção de falar com a secretaria.

### FT-003 — Integração Oficial WhatsApp Cloud API
- **Escopo:** handshake `GET /api/webhooks/whatsapp`, recebimento `POST /api/webhooks/whatsapp` com assinatura HMAC-SHA256, idempotência no MongoDB e envio formatado para Graph API.
- **NFRs:** comparação em tempo constante (`subtle`) para assinatura e verify token; resposta HTTP `200` rápida à Meta; zero log de tokens ou payloads com PII.

#### US-006 — Validar handshake e assinatura HMAC-SHA256 do Webhook Meta
- **História:** Como sistema de backend, quero validar o challenge inicial e a assinatura `X-Hub-Signature-256` de todo evento recebido da Meta, para impedir chamadas forjadas no webhook.
- **Rastreabilidade:** `PRD-MIG` (Seção 3.2, Fase 1 passo 5, Fase 5) · `PLAN-M1` (Seção 2.1 — `signature.rs`)
- **Dependências:** `US-002` · **Bloqueia:** `US-007`
- **INVEST / DoR:** ✅ INVEST OK · DoR OK
- **Estimativa (Fibonacci):** `3`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz (verificação GET):**
    - `Given` `WHATSAPP_VERIFY_TOKEN` configurado
    - `When` a Meta chama `GET /api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=<token>&hub.challenge=12345`
    - `Then` a API responde `200 OK` com corpo plano `12345`.
  - **Erro / Exceção (assinatura inválida no POST):**
    - `Given` um `POST /api/webhooks/whatsapp` com header `X-Hub-Signature-256` ausente ou inválido
    - `When` o middleware valida o HMAC-SHA256 com `WHATSAPP_APP_SECRET`
    - `Then` a API rejeita com `401 Unauthorized` sem acionar o `BotEngine`.
  - **Borda (eventos de status sem mensagem):**
    - `Given` um `POST` assinado corretamente contendo apenas `statuses` (`sent`, `delivered`, `read`)
    - `When` o handler processa o payload
    - `Then` a API responde `200 OK` imediatamente sem enviar resposta ao usuário.

#### US-007 — Processar mensagens recebidas com idempotência e responder via Graph API
- **História:** Como usuário no WhatsApp, quero receber respostas formatadas (botões interativos, listas ou cartão de contato) sem mensagens duplicadas mesmo quando a Meta reenviar o webhook, para ter uma conversa confiável.
- **Rastreabilidade:** `PRD-MIG` (Fase 1 e Fase 5) · `PLAN-M1` (Seção 2.1 — `cloud_client.rs` e `handle_whatsapp_webhook.rs`)
- **Dependências:** `US-003`, `US-004`, `US-006` · **Bloqueia:** `US-012`
- **INVEST / DoR:** ✅ INVEST OK · DoR OK
- **Estimativa (Fibonacci):** `5`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` uma mensagem válida `wamid.xxx` de texto ou clique em botão interativo
    - `When` o webhook processa a mensagem via `BotEngine`
    - `Then` o `WhatsAppGateway` envia `Interactive Reply Buttons` (até 3 opções), `Interactive List` (4–10 opções) ou `contacts` (`vCard`) + `wa.me` via Graph API.
  - **Borda (webhook duplicado):**
    - `Given` que `wamid.xxx` já foi registrado no MongoDB (`webhook_idempotency`, TTL 48h)
    - `When` a Meta reenvia o mesmo `wamid.xxx`
    - `Then` a API retorna `200 OK` e não envia segunda mensagem ao usuário.
  - **Erro / Exceção (mídia não suportada na Meta 1):**
    - `Given` um usuário envia áudio, figurinha ou documento
    - `When` o adaptador parseia o evento
    - `Then` a API responde educadamente que o bot atende por texto/botões e exibe o menu principal + contato da secretaria.

### FT-004 — Endpoints Públicos e WebChat HTTP
- **Escopo:** `GET /api/public/church`, `GET /api/chat/welcome`, `POST /api/chat/messages` com rate limit no MongoDB.
- **NFRs:** CORS restrito à origem do PWA; rate limit contra flood no WebChat público sem login.

#### US-008 — Expor dados públicos da igreja e endpoints do WebChat com rate limit
- **História:** Como aplicação web (`apps/web`), quero consultar os dados públicos da igreja e trocar mensagens com o mesmo `BotEngine` via HTTP, para renderizar a tela geral sem login e o chatbot sincronizados com o WhatsApp.
- **Rastreabilidade:** `PLAN-M1` (Seção 2.1 — Endpoints da API Centralizadora)
- **Dependências:** `US-002`, `US-003` · **Bloqueia:** `US-009`, `US-010`
- **INVEST / DoR:** ✅ INVEST OK · DoR OK
- **Estimativa (Fibonacci):** `3`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` dados seeded em `church_profile` e `menu_nodes`
    - `When` o PWA chama `GET /api/public/church`, `GET /api/chat/welcome` e `POST /api/chat/messages`
    - `Then` a API retorna `200 OK` com JSON tipado contendo perfil público, saudação/botões iniciais e `BotReply`.
  - **Erro / Exceção (rate limit excedido):**
    - `Given` um mesmo cliente/sessão excede o limite de requisições por minuto em `POST /api/chat/messages`
    - `When` envia uma nova mensagem
    - `Then` a API responde `429 Too Many Requests` com `Retry-After` sem acionar o LLM.
  - **Borda (payload inválido ou vazio):**
    - `Given` `POST /api/chat/messages` sem `sessionId` ou com texto acima do limite (ex.: > 1000 chars)
    - `When` a requisição chega à rota
    - `Then` a API retorna `400 Bad Request` com erro estruturado.

---

## EP-003 — Tela Geral Pública Sem Login e Chatbot Web (PWA)

- **Objetivo:** entregar uma tela pública leve, acessível sem login, alinhada ao Estilo B IPB (`genova.choirmember`), com chatbot integrado no app e página de privacidade obrigatória para o App Live da Meta.
- **KPI de Sucesso:** acesso público sem autenticação em < 2 s (LCP), 100% das strings via i18n (`PT | EN | ES`), testes E2E Playwright cobrindo >= 80% dos fluxos críticos.
- **Fora de Escopo:** login/cadastro, painel administrativo web de edição do menu e atendimento humano em tempo real no PWA.

### FT-005 — Tela Geral Institucional Sem Login e Política de Privacidade
- **Escopo:** `HomePage.tsx` (horários, endereço + Google Maps, avisos, CTA WhatsApp, seletor `PT | EN | ES`) e `PrivacyPage.tsx` (`/privacidade`).
- **NFRs:** Atomic Design (`atoms/`, `molecules/`, `organisms/`), Clean Architecture, zero strings hardcoded, PWA instalável (Serwist).

#### US-009 — Exibir tela geral pública sem login com identidade visual Estilo B e i18n
- **História:** Como visitante acessando o link da igreja, quero visualizar horários de cultos, endereço, avisos e botão para o WhatsApp sem precisar fazer login, para encontrar rapidamente informações essenciais da igreja.
- **Rastreabilidade:** `PLAN-M1` (Seção 2.2 — `HomePage.tsx`) · `PRD-MIG` (Seção 3.1)
- **Dependências:** `US-001`, `US-008` · **Bloqueia:** `US-010`, `US-011`
- **INVEST / DoR:** ✅ INVEST OK (com dados seed placeholder se `Q2` ainda aberta) · DoR OK
- **Estimativa (Fibonacci):** `5`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` um visitante anônimo acessa `/`
    - `When` a página carrega `GET /api/public/church`
    - `Then` são exibidos cabeçalho sem botão de login, horários de cultos, card de endereço com link externo de rota, avisos públicos e CTA para WhatsApp no Estilo B (`#F6F7F6`, `#FFFFFF`, `#2F7D5B`).
  - **Erro / Exceção (falha de rede na API):**
    - `Given` que `GET /api/public/church` falha com erro de rede ou `503`
    - `When` a página tenta carregar
    - `Then` um estado de erro amigável com botão "Tentar de novo" é exibido sem tela branca.
  - **Borda (troca de idioma):**
    - `Given` a tela carregada em `pt-BR`
    - `When` o usuário alterna o seletor para `EN` ou `ES`
    - `Then` todos os rótulos da interface atualizam sem recarregar a página e zero textos ficam hardcoded.

#### US-011 — Publicar página `/privacidade` exigida para modo Live na Meta
- **História:** Como responsável técnico pela conta Meta da igreja, quero uma rota pública `/privacidade` explicando o tratamento de mensagens no WhatsApp e WebChat, para cumprir a exigência obrigatória da Meta antes de ativar o app em produção.
- **Rastreabilidade:** `PRD-MIG` (Seção 3.1, Fase 3 passo 4, Critério de Aceite 4) · `PLAN-M1` (Seção 2.2 — `PrivacyPage.tsx`)
- **Dependências:** `US-009` · **Bloqueia:** `US-013`
- **INVEST / DoR:** ✅ INVEST OK · DoR OK
- **Estimativa (Fibonacci):** `1`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` qualquer usuário ou crawler da Meta acessa `/privacidade`
    - `When` a rota é renderizada
    - `Then` exibe a política de privacidade (sem login), acessível também pelo rodapé da `HomePage`.
  - **Borda (multi-idioma):**
    - `Given` o idioma selecionado é `PT`, `EN` ou `ES`
    - `When` o usuário acessa `/privacidade`
    - `Then` o conteúdo e o título da página respeitam o idioma ativo.

### FT-006 — Componente de Chatbot Integrado no App (`WebChat`)
- **Escopo:** painel/drawer de chat, carregamento automático de `/api/chat/welcome`, chips clicáveis, input de texto livre, `HandoffContactCard` e persistência local de `sessionId` e histórico recente.
- **NFRs:** acessível por teclado/mobile; estado otimista com indicador de digitação; sem `window.alert`/`confirm`.

#### US-010 — Interagir com o chatbot no site/app com menu rápido, perguntas livres e handoff
- **História:** Como visitante na tela geral do site/app, quero conversar com o chatbot clicando em botões rápidos ou digitando perguntas livres, para tirar dúvidas e abrir o WhatsApp da secretaria quando precisar de um humano.
- **Rastreabilidade:** `PLAN-M1` (Seção 2.2 — `ChatWidget`, `ChatInlinePanel`, `useWebChat`)
- **Dependências:** `US-004`, `US-005`, `US-008`, `US-009` · **Bloqueia:** `US-013`
- **INVEST / DoR:** ✅ INVEST OK · DoR OK
- **Estimativa (Fibonacci):** `5`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz (menu e pergunta livre):**
    - `Given` o visitante abre a tela geral (desktop inline ou mobile drawer)
    - `When` clica no chip `"Horários de Culto"` e depois envia uma pergunta digitada
    - `Then` o chat exibe a mensagem do usuário imediatamente, mostra indicador de carregamento e renderiza as bolhas de resposta + novos chips devolvidos por `POST /api/chat/messages`.
  - **Caminho feliz (handoff humano):**
    - `Given` a API retorna `ContactCard` na resposta
    - `When` a bolha é renderizada
    - `Then` exibe `HandoffContactCard` com botão `"Abrir WhatsApp da Secretaria"` apontando para `https://wa.me/...` em nova aba (`rel="noopener noreferrer"`).
  - **Erro / Exceção (erro de rede ou `429`):**
    - `Given` `POST /api/chat/messages` retorna falha de rede ou `429`
    - `When` a requisição falha
    - `Then` o chat exibe aviso inline com botão "Tentar novamente" preservando o texto digitado.
  - **Borda (persistência de sessão):**
    - `Given` o visitante já trocou mensagens no WebChat
    - `When` recarrega a página no mesmo navegador
    - `Then` o mesmo `sessionId` anônimo e o histórico recente são restaurados do storage local sem exigir login.

---

## EP-004 — Migração Segura do Número Oficial da Igreja (WhatsApp Cloud API)

- **Objetivo:** validar o bot ponta a ponta no número de teste da Meta (e opcionalmente pré-pago) e migrar o número atual da igreja para a WhatsApp Cloud API com zero risco de banimento e continuidade via secretaria.
- **KPI de Sucesso:** virada concluída em janela <= 15 minutos, 100% dos critérios de aceite do `PRD-MIG` aprovados em produção com número externo.
- **Fora de Escopo:** migração de histórico antigo do aparelho celular e campanhas ativas de marketing.

### FT-007 — Sandbox Meta, Preparação e Virada de Produção
- **Escopo:** Fases 1 a 5 do `PRD-MIG` (App Meta + número de teste → homologação opcional pré-pago → backup + System User Token + Live → apagar conta no celular + registrar número oficial + 2FA → validação pós-virada).
- **NFRs:** token permanente (System User), PIN 2FA em cofre seguro, rollback documentado.

#### US-012 — Validar bot ponta a ponta no Sandbox Meta (e pré-pago opcional)
- **História:** Como equipe de desenvolvimento/liderança, quero testar o bot no número de teste gratuito da Meta (sem tocar no chip oficial da igreja), para aprovar fluxos, textos e handoff antes da virada.
- **Rastreabilidade:** `PRD-MIG` (Fases 1 e 2)
- **Dependências:** `US-007` · **Bloqueia:** `US-013`
- **INVEST / DoR:** ⚠️ `Q3` define se inclui Fase 2 (pré-pago `+55`) · DoR OK para Fase 1
- **Estimativa (Fibonacci):** `2` (Fase 1) / `+1` se incluir Fase 2 pré-pago
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` App Meta criado com produto WhatsApp e webhook HTTPS verificado
    - `When` um dos 5 números autorizados envia `"oi"` para o número de teste da Meta
    - `Then` recebe o menu interativo em < 3s, navega pelas opções, testa fallback e recebe o `vCard` + `wa.me` da secretaria.
  - **Erro / Exceção (número não autorizado no Sandbox):**
    - `Given` um número fora da lista de 5 números de teste envia mensagem
    - `When` a API tenta responder no modo Desenvolvimento
    - `Then` a Graph API retorna erro de destinatário não permitido e o erro é registrado sem derrubar o serviço.

#### US-013 — Executar preparação e virada do número oficial da igreja para produção (Go-Live)
- **História:** Como liderança da igreja, quero migrar o número atual da igreja para a WhatsApp Cloud API com backup prévio, token permanente e handoff ativo, para atender qualquer membro ou visitante 24/7 com segurança.
- **Rastreabilidade:** `PRD-MIG` (Fases 3, 4 e 5 + Matriz de Riscos)
- **Dependências:** `US-010`, `US-011`, `US-012` · **Bloqueia:** encerramento da Meta 1
- **INVEST / DoR:** ✅ Checklist objetivo no `PRD-MIG` · DoR depende de concluir `US-011` e `US-012`
- **Estimativa (Fibonacci):** `3`
- **Critérios de Aceite (BDD):**
  - **Caminho feliz:**
    - `Given` backup concluído, `/privacidade` publicada, System User Token permanente configurado, App Meta em modo *Live* e conta apagada no celular da igreja
    - `When` o número oficial é registrado no WhatsApp Manager com OTP + 2FA e `WHATSAPP_PHONE_NUMBER_ID` é atualizado em produção
    - `Then` qualquer número externo envia mensagem ao número oficial da igreja e recebe menu, FAQ/IA e handoff da secretaria corretamente.
  - **Erro / Exceção (falha no recebimento de SMS OTP):**
    - `Given` o código SMS não chega após apagar a conta no celular
    - `When` passam 5 minutos
    - `Then` aciona-se a verificação por chamada de voz ou aguarda-se 15 minutos conforme plano de contingência do `PRD-MIG`.
  - **Borda (estouro de custo/erro em LLM após Go-Live):**
    - `Given` aumento inesperado de tráfego ou erro no provedor LLM em produção
    - `When` `AI_FALLBACK_ENABLED=false` é aplicado nas envs de produção
    - `Then` o bot continua 100% operacional com Menu determinístico + FAQ + Handoff da secretaria sem downtime.
