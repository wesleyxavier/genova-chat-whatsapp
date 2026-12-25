import type { PersistedChatSession } from '../../domain/entities/chat';
import type { ChatSessionStore } from '../../domain/ports/chat_session_store';

const STORAGE_KEY = 'genova_webchat_session_v1';

export class LocalStorageChatSessionStore implements ChatSessionStore {
  load(): PersistedChatSession | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedChatSession>;
      if (typeof parsed.sessionId !== 'string' || !Array.isArray(parsed.messages)) {
        return null;
      }
      return {
        sessionId: parsed.sessionId,
        messages: parsed.messages,
        lastState: typeof parsed.lastState === 'string' ? parsed.lastState : undefined,
      };
    } catch {
      return null;
    }
  }

  save(session: PersistedChatSession): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
}
