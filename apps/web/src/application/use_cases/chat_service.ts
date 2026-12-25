import type {
  ChatApiResponse,
  ChatMessage,
  Locale,
  PersistedChatSession,
} from '../../domain/entities/chat';
import type { ChatRepository } from '../../domain/ports/chat_repository';
import type { ChatSessionStore } from '../../domain/ports/chat_session_store';

const MAX_PERSISTED_MESSAGES = 60;

export function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function trimMessages(messages: ChatMessage[]): ChatMessage[] {
  if (messages.length <= MAX_PERSISTED_MESSAGES) {
    return messages;
  }
  return messages.slice(messages.length - MAX_PERSISTED_MESSAGES);
}

export function createBotMessage(response: ChatApiResponse): ChatMessage {
  return {
    id: createMessageId(),
    role: 'bot',
    createdAt: new Date().toISOString(),
    blocks: response.messages,
  };
}

export function createUserMessage(text: string): ChatMessage {
  return {
    id: createMessageId(),
    role: 'user',
    createdAt: new Date().toISOString(),
    text,
  };
}

export class ChatService {
  private readonly repository: ChatRepository;
  private readonly sessionStore: ChatSessionStore;

  constructor(repository: ChatRepository, sessionStore: ChatSessionStore) {
    this.repository = repository;
    this.sessionStore = sessionStore;
  }

  loadSession(): PersistedChatSession {
    const existing = this.sessionStore.load();
    if (existing && existing.sessionId) {
      return existing;
    }
    const fresh: PersistedChatSession = {
      sessionId: createSessionId(),
      messages: [],
    };
    this.sessionStore.save(fresh);
    return fresh;
  }

  persistSession(session: PersistedChatSession): void {
    this.sessionStore.save({
      ...session,
      messages: trimMessages(session.messages),
    });
  }

  resetSession(): PersistedChatSession {
    this.sessionStore.clear();
    const fresh: PersistedChatSession = {
      sessionId: createSessionId(),
      messages: [],
    };
    this.sessionStore.save(fresh);
    return fresh;
  }

  async fetchWelcome(locale: Locale, signal?: AbortSignal): Promise<ChatApiResponse> {
    return this.repository.getWelcome(locale, signal);
  }

  async sendMessage(
    params: {
      sessionId: string;
      text: string;
      actionId?: string;
      locale: Locale;
    },
    signal?: AbortSignal,
  ): Promise<ChatApiResponse> {
    return this.repository.sendMessage(params, signal);
  }
}
