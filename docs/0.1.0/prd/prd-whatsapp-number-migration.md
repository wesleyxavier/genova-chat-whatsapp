# PRD — Migração do Número de Celular da Igreja para Chatbot (WhatsApp Cloud API)

> **Projeto:** `genova-chat-whatsapp` — Meta 1 (MVP)  
> **Canal oficial definido:** WhatsApp Cloud API (Meta)  
> **Estratégia de atendimento humano (Meta 1):** Redirecionamento via link `wa.me` / cartão de contato (`vCard`) para o número da secretaria/responsável  
> **Motor de respostas:** Híbrido (menu estruturado + fallback com IA/FAQ)

---

## 1. Respostas Diretas às Dúvidas Iniciais

### 1.1 Dá para testar sem usar conta Meta Business?

**Não 100% fora do ecossistema Meta, mas sim sem CNPJ e sem custo na fase de desenvolvimento.**

- Para gerar chaves da **WhatsApp Cloud API**, a Meta exige um **App no Meta for Developers** vinculado a um **Portfólio Empresarial (Meta Business Portfolio)** — a criação é **gratuita** e pode ser feita com conta pessoal do Facebook/Meta em poucos minutos.
- **Durante o desenvolvimento (Sandbox):** a própria Meta fornece um **número de teste gratuito** (prefixo americano `+1 555...`), pronto para enviar e receber mensagens para até **5 números de destino autorizados** (ex.: seu celular e o de membros da equipe).
- **Verificação de Empresa (CNPJ / documentos da igreja):** **não é obrigatória** para desenvolver e testar. Para produção em escala (aumentar limite de conversas iniciadas pela empresa acima de 250/24h e exibir nome oficial verificado), a verificação do CNPJ da igreja no Meta Business Manager passa a ser recomendada/exigida.

### 1.2 Consigo testar num número pessoal pré-pago?

| Cenário | Funciona na Cloud API? | O que acontece com o chip/app | Recomendação |
| :--- | :--- | :--- | :--- |
| **Número de teste da Meta (Sandbox)** | **Sim (nativo)** | Zero impacto em qualquer chip pessoal. Recebe webhooks e responde até 5 números cadastrados. | **Usar durante todo o desenvolvimento.** |
| **Número pré-pago pessoal (chip dedicado sem WhatsApp ativo)** | **Sim** | O chip recebe um SMS ou ligação de 6 dígitos da Meta para registro na API. **Não pode** ficar logado no WhatsApp comum ao mesmo tempo. | **Usar apenas em homologação (staging)** se quiser testar com número brasileiro `+55` antes de migrar o número oficial da igreja. |
| **Número pessoal que você usa todo dia no WhatsApp** | **NÃO recomendado** | Ao registrar na Cloud API, você precisa **apagar a conta do app WhatsApp no celular**; perde o uso normal no aparelho e o histórico local não migra para a API. | **Nunca usar seu número pessoal principal.** |

> [!WARNING]
> **Regra crítica da WhatsApp Cloud API:** um número registrado diretamente na Cloud API **não funciona simultaneamente** no aplicativo WhatsApp Messenger comum do celular. Antes de migrar o número atual da igreja, defina qual número ficará como **contato humano da secretaria** para receber os redirecionamentos (`wa.me` / `vCard`).

---

## 2. Objetivo e Escopo do PRD

Transformar o número de telefone atual da igreja em um canal oficial de atendimento automatizado via **WhatsApp Cloud API**, garantindo:
1. **Zero risco de banimento** (100% aderente aos Termos da Meta).
2. **Transição segura** com período de validação no número de teste da Meta (e opcionalmente em chip pré-pago de homologação).
3. **Continuidade do atendimento humano** por meio de link `wa.me` e cartão de contato (`vCard`) direcionados à secretaria/pastor.
4. **Custo operacional mínimo** (conversas iniciadas pelo usuário — *service conversations* — são gratuitas na política atual da Meta dentro da janela de 24 horas).

### Fora de Escopo (Meta 1)
- Painel de atendimento humano omnichannel (BOT ↔ HUMANO) dentro do PWA.
- Disparo em massa de campanhas ativas (*marketing templates* pagos).
- Migração de histórico de conversas antigas do aparelho celular da secretaria.

---

## 3. Pré-requisitos

### 3.1 Administrativos e Institucionais (Igreja)
- [ ] **Acesso físico ao chip/aparelho** do número atual da igreja (necessário para receber SMS ou chamada de voz com código PIN de 6 dígitos na etapa de migração).
- [ ] **Backup completo** das conversas e contatos do WhatsApp atual da igreja (Google Drive / iCloud + exportação de contatos importantes).
- [ ] **Número secundário da secretaria/responsável** definido para receber o handoff humano (`wa.me/55...` + `vCard`).
- [ ] **Dados institucionais da igreja** (CNPJ, razão social, endereço, site/domínio da tela pública) para o Meta Business Portfolio.
- [ ] **Política de Privacidade pública** publicada na URL do app (ex.: `https://<dominio>/privacidade`) — obrigatória para colocar o App da Meta em modo *Live*.

### 3.2 Técnicos (Desenvolvimento e Infraestrutura)
- [ ] Conta no [Meta for Developers](https://developers.facebook.com/).
- [ ] **API Bot Centralizadora** publicada em HTTPS com certificado válido (ex.: Vercel) expondo `GET /api/webhooks/whatsapp` (verificação) e `POST /api/webhooks/whatsapp` (recebimento de eventos).
- [ ] Variáveis de ambiente configuradas na API (nunca commitadas):
  - `WHATSAPP_VERIFY_TOKEN`
  - `WHATSAPP_APP_SECRET` (validação HMAC-SHA256 `X-Hub-Signature-256`)
  - `WHATSAPP_ACCESS_TOKEN` (System User Token permanente em produção)
  - `WHATSAPP_PHONE_NUMBER_ID`
  - `SECRETARY_WHATSAPP_NUMBER` (destino do handoff humano)

---

## 4. Fluxo de Transição (Visão Geral)

```mermaid
flowchart LR
    F1["Fase 1: Sandbox<br/>(Número de teste Meta)"] --> F2["Fase 2: Homologação<br/>(Opcional: chip pré-pago +55)"]
    F2 --> F3["Fase 3: Preparação<br/>(Backup + Aviso + Número Secretaria)"]
    F3 --> F4["Fase 4: Migração do Número<br/>(Remover do App -> Registrar na Cloud API)"]
    F4 --> F5["Fase 5: Go-Live<br/>(System User Token + Modo Live)"]
```

---

## 5. Passo a Passo Operacional

### Fase 1 — Ambiente de Teste Gratuito (Sem mexer no número da igreja)
1. Acesse **Meta for Developers** → **Meus Apps** → **Criar App**.
2. Selecione o caso de uso **Outro** → tipo **Empresa (Business)** e vincule a um **Portfólio Empresarial** (pode criar um novo gratuitamente).
3. No painel do App, adicione o produto **WhatsApp**.
4. Em **WhatsApp → Configuração da API**:
   - Copie o **Phone Number ID** do número de teste fornecido pela Meta.
   - Cadastre até 5 números de celular da equipe na lista **Para (números de teste)** e confirme o código recebido no WhatsApp de cada um.
   - Gere um token temporário (validade de 24h) apenas para testes iniciais.
5. Em **WhatsApp → Configuração (Webhook)**:
   - Informe a URL pública `https://<sua-api>/api/webhooks/whatsapp`.
   - Informe o `WHATSAPP_VERIFY_TOKEN` definido na API.
   - Clique em **Verificar e salvar** e assine o campo **`messages`**.
6. **Critério de saída da Fase 1:** enviar "oi" do seu celular para o número de teste da Meta e receber o menu estruturado + testar fallback IA + testar botão de handoff para secretaria.

### Fase 2 — Homologação com Pré-pago (Opcional)
> Execute esta fase somente se a liderança quiser validar com um número `+55` real antes de migrar o número oficial da igreja.

1. Use um chip pré-pago dedicado **sem conta ativa no WhatsApp**.
2. Em **WhatsApp → Configuração da API → Adicionar número de telefone**, informe o nome de exibição temporário e o número `+55` do pré-pago.
3. Confirme o código recebido por SMS ou ligação.
4. Atualize `WHATSAPP_PHONE_NUMBER_ID` no ambiente de staging e valide o fluxo completo com 3 a 5 líderes da igreja.

### Fase 3 — Preparação para Migração do Número Oficial da Igreja
Execute **48 horas antes** da virada:
1. Realize **backup completo** no celular da igreja (WhatsApp → Configurações → Conversas → Backup) e salve os contatos essenciais.
2. Valide que o **número secundário da secretaria** está ativo no WhatsApp e configurado na variável `SECRETARY_WHATSAPP_NUMBER`.
3. Crie um **Usuário do Sistema (System User)** no Meta Business Settings:
   - Permissões: `whatsapp_business_messaging` e `whatsapp_business_management`.
   - Gere um **Token de Acesso Permanente** (não expira em 24h como o token de teste).
4. Publique a página `/privacidade` no PWA e cadastre a URL nas **Configurações Básicas do App Meta**.
5. Mude a chave do App Meta de **Desenvolvimento** para **Ativo (Live)**.

### Fase 4 — Migração do Número Atual da Igreja (Virada)
> [!CAUTION]
> **Janela recomendada:** horário de baixo movimento (ex.: segunda-feira à noite). O número ficará indisponível por cerca de 5 a 15 minutos durante a troca.

1. No celular onde o número atual da igreja está instalado:
   - Abra o WhatsApp (ou WhatsApp Business) → **Configurações → Conta → Apagar conta** (*Delete account*).
   - **Importante:** apenas desinstalar o app **não** libera o número; é obrigatório apagar a conta do aplicativo para a Meta permitir o registro na Cloud API.
2. Aguarde 3 minutos.
3. No painel **Meta Business / WhatsApp Manager → Números de telefone → Adicionar número de telefone**:
   - Defina o **Nome de exibição oficial** (ex.: `IPB Jardim Alvorada` — deve corresponder ao nome público da igreja).
   - Selecione categoria **Organização religiosa / Sem fins lucrativos**.
   - Informe o número atual da igreja com DDI `+55` e DDD.
4. Escolha verificação por **SMS** ou **Chamada de voz** e insira o código de 6 dígitos recebido no chip da igreja.
5. Configure o **PIN de verificação em duas etapas (2FA)** da Cloud API e guarde-o em cofre seguro.
6. Atualize `WHATSAPP_PHONE_NUMBER_ID` e `WHATSAPP_ACCESS_TOKEN` (System User permanente) nas variáveis de ambiente de produção da API.
7. Configure a foto de perfil, descrição institucional, endereço e link da tela pública no **WhatsApp Manager → Perfil**.

### Fase 5 — Validação Pós-Virada (Go-Live)
- [ ] Enviar mensagem de um número externo (que não está na lista de teste) para o número oficial da igreja.
- [ ] Confirmar resposta do menu principal em menos de 3 segundos.
- [ ] Testar cada opção do menu (horários, endereço, pedidos/secretaria, eventos).
- [ ] Testar pergunta livre (fallback IA/FAQ).
- [ ] Testar opção "Falar com a secretaria" e confirmar abertura correta do link `wa.me` / `vCard` do número humano.
- [ ] Confirmar nos logs da API que a assinatura `X-Hub-Signature-256` está sendo validada e webhooks duplicados estão sendo ignorados (idempotência).

---

## 6. Matriz de Riscos e Plano de Contingência (Rollback)

| Risco | Impacto | Mitigação | Contingência / Rollback |
| :--- | :--- | :--- | :--- |
| Número não libera imediatamente após apagar conta no celular | Médio (atraso na virada) | Apagar conta (não só desinstalar) e aguardar 5 min. | Tentar verificação por chamada de voz ou aguardar 15 min antes de reenviar OTP. |
| Nome de exibição rejeitado pela Meta | Médio | Usar exatamente o nome público que aparece no site/redes da igreja. | Ajustar nome para corresponder à razão social/nome fantasia da página pública. |
| Token de teste expirar em produção (24h) | Alto (bot para de responder) | Obrigatório gerar **System User Token** permanente antes do Go-Live. | Regerar token no Meta Business Settings e atualizar env na Vercel. |
| Necessidade de voltar o número para o celular comum | Alto | Validar tudo na Fase 1 e 2 antes da virada. | Excluir o número no WhatsApp Manager → aguardar liberação → registrar novamente no app WhatsApp no celular (histórico da API não volta para o celular). |
| Aumento inesperado de custos de IA ou WhatsApp | Médio | Menu determinístico resolve ~80% das perguntas sem LLM; conversas de serviço (iniciadas pelo usuário) são gratuitas na janela de 24h; rate limit por remetente. | Desativar fallback LLM por feature flag (`AI_FALLBACK_ENABLED=false`) mantendo 100% do menu + FAQ estático operando. |

---

## 7. Critérios de Aceite do PRD

1. Equipe consegue desenvolver e validar todo o fluxo sem pagar nada e sem tocar no chip oficial da igreja (usando número de teste da Meta).
2. Número oficial da igreja migrado para a WhatsApp Cloud API respondendo qualquer usuário externo em modo *Live*.
3. Handoff humano funcional via `wa.me` + `vCard` apontando para o contato da secretaria.
4. Página `/privacidade` publicada e vinculada ao App da Meta.
5. Checklist de backup e 2FA concluído antes da virada.
