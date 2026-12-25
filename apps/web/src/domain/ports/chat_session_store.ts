import type { PersistedChatSession } from '../entities/chat';

export interface ChatSessionStore {
  load(): PersistedChatSession | null;
  save(session: PersistedChatSession): void;
  clear(): void;
}
