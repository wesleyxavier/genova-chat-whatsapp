# Design System — Estilo B IPB (`genova-chat-whatsapp` `0.1.0`)

> Identidade visual oficial alinhada ao `genova.choirmember`, adaptada para a tela geral pública (sem login) e o drawer/painel de WebChat da igreja.

## 1. Princípios Visuais

- **Tema claro (Light Theme):** legibilidade imediata em dispositivos móveis sob luz natural.
- **Sobriedade institucional:** superfícies limpas, bordas sutis e verde IPB apenas em ações primárias, links ativos e destaques semânticos.
- **Zero login na experiência pública:** hierarquia direta para horários de culto, endereço, avisos, CTA do WhatsApp e chatbot.
- **Mobile-first responsivo:** layout em coluna única no mobile com drawer de chat e layout de duas colunas no desktop com painel de chat lateral/inline.

## 2. Paleta de Cores (Tokens)

| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--color-bg-canvas` | `#F6F7F6` | Fundo geral da página (`body` e área externa dos cards). |
| `--color-bg-surface` | `#FFFFFF` | Fundo de cards, header, drawer de chat e bolhas do bot. |
| `--color-bg-subtle` | `#EEF2EF` | Superfícies secundárias, chips em hover e indicador de digitação. |
| `--color-primary` | `#2F7D5B` | Botões primários, bolha do usuário, badge ativo e CTA WhatsApp. |
| `--color-primary-hover` | `#1F6B4A` | Estado hover/pressed de botões primários e links em destaque. |
| `--color-primary-soft` | `#E6F2EC` | Fundo suave para chips selecionáveis e ícones de apoio. |
| `--color-text-primary` | `#1A2420` | Títulos, corpo principal e valores de destaque. |
| `--color-text-secondary` | `#4A5952` | Subtítulos, metadados, horários e rótulos de formulário. |
| `--color-border` | `#DDE3DF` | Divisórias sutis e bordas de cards e inputs. |
| `--color-danger` | `#B42318` | Avisos inline de erro de rede ou limite de requisições (`429`). |
| `--color-danger-soft` | `#FEF3F2` | Fundo de alerta inline de erro. |

## 3. Tipografia

- **Família principal:** `Inter`, system-ui, `-apple-system`, `sans-serif`.
- **Escala tipográfica:**
  - `Display / H1`: `1.75rem` (28px) mobile / `2.25rem` (36px) desktop, peso `700`, line-height `1.2`.
  - `Section Title / H2`: `1.25rem` (20px), peso `600`, line-height `1.3`.
  - `Card Title / H3`: `1rem` (16px), peso `600`, line-height `1.4`.
  - `Body`: `0.9375rem` (15px), peso `400`, line-height `1.5`.
  - `Caption / Chip`: `0.8125rem` (13px), peso `500`, line-height `1.35`.

## 4. Espaçamento, Bordas e Elevação

- **Grid base:** múltiplos de `4px` (`8px`, `12px`, `16px`, `24px`, `32px`).
- **Raio de borda:**
  - Cards e painel de chat: `16px` (`rounded-2xl`).
  - Inputs e cards de handoff: `12px` (`rounded-xl`).
  - Chips rápidos e botões de ação: `9999px` (`rounded-full`) ou `12px` (`rounded-xl`).
  - Bolhas de mensagem: `16px` com canto inferior direcional reduzido (`4px`).
- **Sombra:** elevação mínima (`0 1px 2px rgba(26, 36, 32, 0.05)`) em cards; sombra média (`0 12px 32px rgba(26, 36, 32, 0.12)`) apenas no drawer/modal flutuante de chat.

## 5. Componentes Principais (Atomic Design)

- **Atoms:** `Button`, `Chip`, `Input`, `Badge`, `LocaleToggle` (`PT | EN | ES`).
- **Molecules:** `ScheduleRow`, `NoticeCard`, `ChatMessageBubble`, `QuickReplyGroup`, `HandoffContactCard`.
- **Organisms:** `PublicHeader` (sem botão de login), `ChurchInfoSection`, `ChatWidget` (drawer mobile), `ChatInlinePanel` (desktop), `PublicFooter` (com link `/privacidade`).

## 6. Acessibilidade e Responsividade

- Contraste mínimo `4.5:1` em texto normal (`#1A2420` sobre `#FFFFFF` e `#FFFFFF` sobre `#2F7D5B`).
- Foco visível com ring verde (`#2F7D5B` / `2px` offset) em todos os botões, links, chips e inputs.
- Alvo mínimo de toque de `44px × 44px` no mobile.
- Zero uso de `window.alert` ou `window.confirm`; erros exibidos inline com ação de retry.
- Suporte completo a `pt-BR`, `en-US` e `es-ES` sem strings hardcoded.
