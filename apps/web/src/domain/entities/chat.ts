export type Locale = 'pt-BR' | 'en-US' | 'es-ES';

export interface QuickReplyOption {
  id: string;
  label: string;
}

export interface TextReplyBlock {
  type: 'text';
  text: string;
}

export interface QuickRepliesBlock {
  type: 'quick_replies';
  prompt: string;
  options: QuickReplyOption[];
}

export interface ContactCardBlock {
  type: 'contact_card';
  name: string;
  phone: string;
  waUrl: string;
  description: string;
}

export type ReplyBlock = TextReplyBlock | QuickRepliesBlock | ContactCardBlock;

export interface ChatApiResponse {
  sessionId?: string;
  source: string;
  nextState: string;
  messages: ReplyBlock[];
}

export interface ChatSendRequest {
  sessionId: string;
  text: string;
  actionId?: string;
  locale: Locale;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  createdAt: string;
  text?: string;
  blocks?: ReplyBlock[];
}

export interface PersistedChatSession {
  sessionId: string;
  messages: ChatMessage[];
  lastState?: string;
}

export type ChatErrorKind = 'rate_limit' | 'network' | 'server';

export class ChatApiError extends Error {
  readonly kind: ChatErrorKind;
  readonly status?: number;

  constructor(kind: ChatErrorKind, message: string, status?: number) {
    super(message);
    this.name = 'ChatApiError';
    this.kind = kind;
    this.status = status;
  }
}
